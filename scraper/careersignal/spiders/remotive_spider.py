import scrapy
import json
import sys
import os
from datetime import datetime

# Add backend to path so we can import models and database
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'backend'))

from database import SessionLocal
import models


class RemotiveSpider(scrapy.Spider):
    """
    Spider for Remotive.com — a public, scraper-friendly remote job board.
    Uses their official public API (no login or scraping needed!).
    Runs daily via a scheduled task (Windows Task Scheduler or cron).
    """
    name = "remotive"
    allowed_domains = ["remotive.com"]

    # Target roles for CareerSignal AI
    TARGET_CATEGORIES = [
        "data",
        "machine-learning",
        "software-dev",
    ]

    def start_requests(self):
        for category in self.TARGET_CATEGORIES:
            url = f"https://remotive.com/api/remote-jobs?category={category}&limit=50"
            yield scrapy.Request(url=url, callback=self.parse, meta={"category": category})

    def parse(self, response):
        try:
            data = json.loads(response.text)
            jobs = data.get("jobs", [])
            self.logger.info(f"Fetched {len(jobs)} jobs for category '{response.meta['category']}'")

            db = SessionLocal()
            inserted = 0

            for job in jobs:
                # Only process AI/Data/ML related roles
                title = job.get("title", "")
                if not self._is_relevant(title):
                    continue

                job_id = str(job.get("id", ""))
                
                # Avoid duplicates
                exists = db.query(models.Job).filter(models.Job.id == job_id).first()
                if exists:
                    continue

                posted_str = job.get("publication_date", "")
                try:
                    posted_date = datetime.strptime(posted_str[:10], "%Y-%m-%d")
                except Exception:
                    posted_date = datetime.utcnow()

                db_job = models.Job(
                    id=job_id,
                    title=title,
                    company=job.get("company_name", "Unknown"),
                    location=job.get("candidate_required_location", "Remote"),
                    description=job.get("description", "")[:5000],  # truncate long descriptions
                    source="Remotive",
                    posted_date=posted_date,
                    
                    # Default values for upgraded schema
                    remote_type="Remote",
                    country=job.get("candidate_required_location", "Remote"),
                    posted_year=posted_date.year,
                    experience_level="Intermediate", # Default for live jobs
                    employment_type=job.get("job_type", "Full-time"),
                )
                db.add(db_job)

                # Extract skills using NLP pipeline and insert job_skills
                from nlp import extract_skills_from_text
                desc_text = job.get("description", "") or ""
                # Strip HTML tags if any (Remotive descriptions can have HTML)
                import re
                clean_text = re.sub(r'<[^>]*>', ' ', desc_text)
                skill_ids = extract_skills_from_text(clean_text)
                for skill_id in skill_ids:
                    db_js = models.JobSkill(
                        job_id=job_id,
                        skill_id=skill_id,
                        count=1,
                        skill_level="Intermediate" # Default skill level for live scraped jobs
                    )
                    db.add(db_js)

                inserted += 1

            db.commit()
            db.close()
            self.logger.info(f"Inserted {inserted} new jobs and their skills into database.")

        except Exception as e:
            self.logger.error(f"Error parsing response: {e}")

    def _is_relevant(self, title: str) -> bool:
        """Filter for Data/AI/ML roles only."""
        keywords = [
            "data", "analyst", "scientist", "engineer", "ml", "ai",
            "machine learning", "deep learning", "nlp", "llm",
            "python", "analytics", "bi", "intelligence"
        ]
        title_lower = title.lower()
        return any(kw in title_lower for kw in keywords)
