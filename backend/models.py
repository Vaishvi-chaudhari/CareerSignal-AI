from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, Float
from sqlalchemy.sql import func
from database import Base

class Job(Base):
    __tablename__ = "jobs"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, index=True)
    company = Column(String)
    location = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    source = Column(String, default="Kaggle", nullable=True)
    scraped_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=True)
    posted_date = Column(DateTime(timezone=True), nullable=True)
    
    # Kaggle-rich metadata columns
    industry = Column(String, nullable=True)
    country = Column(String, nullable=True)
    city = Column(String, nullable=True)
    remote_type = Column(String, nullable=True)
    experience_level = Column(String, nullable=True)
    min_experience_years = Column(Integer, nullable=True)
    salary_min_usd = Column(Integer, nullable=True)
    salary_max_usd = Column(Integer, nullable=True)
    employment_type = Column(String, nullable=True)
    posted_year = Column(Integer, nullable=True)
    company_type = Column(String, nullable=True)
    company_size = Column(String, nullable=True)

class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    skill_name = Column(String, unique=True, index=True)
    normalized_name = Column(String, index=True)
    category = Column(String, nullable=True)

class JobSkill(Base):
    __tablename__ = "job_skills"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    job_id = Column(String, ForeignKey("jobs.id"), index=True)
    skill_id = Column(Integer, ForeignKey("skills.id"), index=True)
    count = Column(Integer, default=1)
    skill_level = Column(String, nullable=True) # Basic / Intermediate / Advanced

class Forecast(Base):
    __tablename__ = "forecasts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    skill_id = Column(Integer, ForeignKey("skills.id"), index=True)
    forecast_date = Column(DateTime(timezone=True))
    predicted_count = Column(Integer)
    trend_label = Column(String) # Rising, Declining, Stable
    growth_rate = Column(Float, nullable=True) # Percentage growth rate

class YearlySkillCount(Base):
    __tablename__ = "yearly_skill_counts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    skill_id = Column(Integer, ForeignKey("skills.id"), index=True)
    role_category = Column(String, index=True, nullable=True)
    country = Column(String, index=True, nullable=True)
    year = Column(Integer, index=True)
    count = Column(Integer, default=0)

class CountryTrend(Base):
    __tablename__ = "country_trends"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    country = Column(String, index=True)
    year = Column(Integer, index=True)
    total_ai_jobs = Column(Integer, default=0)
    avg_salary_usd = Column(Integer, nullable=True)
    remote_percentage = Column(Integer, nullable=True)
    top_skill = Column(String, nullable=True)
