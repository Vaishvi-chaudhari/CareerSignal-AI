import os
import pandas as pd
import random
from datetime import datetime, timedelta
from database import SessionLocal, engine
import models

# Recreate tables to guarantee correct schema is applied
print("Recreating database tables...")
models.Base.metadata.drop_all(bind=engine)
models.Base.metadata.create_all(bind=engine)

def clean_val(val, val_type=str):
    if pd.isna(val) or val == "":
        return None
    try:
        return val_type(val)
    except:
        return None

def seed_data():
    db = SessionLocal()
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    
    print("Loading CSV datasets...")
    jobs_df = pd.read_csv(os.path.join(base_dir, 'data', 'ai_jobs.csv'))
    skills_df = pd.read_csv(os.path.join(base_dir, 'data', 'skills_demand.csv'))
    mapping_df = pd.read_csv(os.path.join(base_dir, 'data', 'job_title_mapping.csv'))
    country_trends_df = pd.read_csv(os.path.join(base_dir, 'data', 'country_ai_trends.csv'))

    # 1. Seed Skills first so we can map names to IDs
    print("Seeding skills table...")
    unique_skills_df = skills_df.groupby(['skill', 'skill_category']).size().reset_index(name='temp_count')
    
    skills_list = []
    skill_map = {} # skill_name -> skill_id
    
    for idx, row in unique_skills_df.iterrows():
        skill_name = str(row['skill'])
        normalized = skill_name.lower().strip()
        category = clean_val(row['skill_category'])
        
        db_skill = models.Skill(
            skill_name=skill_name,
            normalized_name=normalized,
            category=category
        )
        skills_list.append(db_skill)
    
    db.bulk_save_objects(skills_list)
    db.commit()
    
    # Reload skills to get IDs
    db_skills = db.query(models.Skill).all()
    for s in db_skills:
        skill_map[s.skill_name] = s.id

    # 2. Seed Jobs with rich metadata
    print("Seeding jobs table (50,000+ records)...")
    jobs_list = []
    
    for idx, row in jobs_df.iterrows():
        year = int(row['posted_year']) if pd.notna(row['posted_year']) else 2023
        start_date = datetime(year, 1, 1)
        end_date = datetime(year, 12, 31)
        random_days = random.randint(0, (end_date - start_date).days)
        posted_date = start_date + timedelta(days=random_days)
        
        db_job = models.Job(
            id=str(row['job_id']),
            title=str(row['job_title']),
            company=clean_val(row['company_type']),
            location=clean_val(row['country']),
            description="",  # Kaggle doesn't supply description
            source="Kaggle",
            posted_date=posted_date,
            
            # Rich columns
            industry=clean_val(row['industry']),
            country=clean_val(row['country']),
            city=clean_val(row['city']),
            remote_type=clean_val(row['remote_type']),
            experience_level=clean_val(row['experience_level']),
            min_experience_years=clean_val(row['min_experience_years'], int),
            salary_min_usd=clean_val(row['salary_min_usd'], int),
            salary_max_usd=clean_val(row['salary_max_usd'], int),
            employment_type=clean_val(row['employment_type']),
            posted_year=year,
            company_type=clean_val(row['company_type']),
            company_size=clean_val(row['company_size'])
        )
        jobs_list.append(db_job)
        
        if len(jobs_list) >= 5000:
            db.bulk_save_objects(jobs_list)
            db.commit()
            jobs_list = []
            
    if jobs_list:
        db.bulk_save_objects(jobs_list)
        db.commit()

    # Pre-fetch valid job IDs in database
    valid_job_ids = {job_id for (job_id,) in db.query(models.Job.id).all()}

    # 3. Seed JobSkills with levels
    print("Seeding job_skills table...")
    job_skills_list = []
    for idx, row in skills_df.iterrows():
        job_id = str(row['job_id'])
        skill_name = str(row['skill'])
        level = clean_val(row['skill_level'])
        
        if job_id in valid_job_ids and skill_name in skill_map:
            db_js = models.JobSkill(
                job_id=job_id,
                skill_id=skill_map[skill_name],
                count=1,
                skill_level=level
            )
            job_skills_list.append(db_js)
            
        if len(job_skills_list) >= 5000:
            db.bulk_save_objects(job_skills_list)
            db.commit()
            job_skills_list = []
            
    if job_skills_list:
        db.bulk_save_objects(job_skills_list)
        db.commit()

    # 4. Seed CountryTrends
    print("Seeding country_trends table...")
    trends_list = []
    for idx, row in country_trends_df.iterrows():
        db_trend = models.CountryTrend(
            country=str(row['country']),
            year=int(row['year']),
            total_ai_jobs=int(row['total_ai_jobs']),
            avg_salary_usd=clean_val(row['avg_salary_usd'], int),
            remote_percentage=clean_val(row['remote_percentage'], int),
            top_skill=clean_val(row['top_skill'])
        )
        trends_list.append(db_trend)
    db.bulk_save_objects(trends_list)
    db.commit()

    # 5. Seed YearlySkillCounts
    print("Calculating and seeding yearly_skill_counts table...")
    jobs_with_role = pd.merge(jobs_df, mapping_df, on='job_title', how='left')
    merged = pd.merge(skills_df, jobs_with_role, on='job_id', how='inner')
    grouped = merged.groupby(['skill', 'role_category', 'country', 'posted_year']).size().reset_index(name='count')
    
    yearly_counts_list = []
    for idx, row in grouped.iterrows():
        skill_name = str(row['skill'])
        if skill_name in skill_map:
            db_ysc = models.YearlySkillCount(
                skill_id=skill_map[skill_name],
                role_category=clean_val(row['role_category']),
                country=clean_val(row['country']),
                year=int(row['posted_year']),
                count=int(row['count'])
            )
            yearly_counts_list.append(db_ysc)
            
        if len(yearly_counts_list) >= 5000:
            db.bulk_save_objects(yearly_counts_list)
            db.commit()
            yearly_counts_list = []
            
    if yearly_counts_list:
        db.bulk_save_objects(yearly_counts_list)
        db.commit()

    print("Database seeding completed successfully!")
    db.close()

if __name__ == "__main__":
    seed_data()
