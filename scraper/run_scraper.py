"""
run_scraper.py — Daily job scraper runner for CareerSignal AI

Run this script manually or schedule it with Windows Task Scheduler
to auto-fetch new jobs every day at 2:00 AM.

Usage:
    python run_scraper.py

To schedule (Windows Task Scheduler):
    - Program: python
    - Arguments: C:\\...\\CareerSignal-Project\\scraper\\run_scraper.py
    - Trigger: Daily at 2:00 AM
"""

import subprocess
import sys
import os
import logging
from datetime import datetime

# Setup logging
log_dir = os.path.join(os.path.dirname(__file__), '..', 'logs')
os.makedirs(log_dir, exist_ok=True)
log_file = os.path.join(log_dir, f"scraper_{datetime.now().strftime('%Y%m%d')}.log")

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.FileHandler(log_file),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)


def run_spider(spider_name: str):
    """Run a Scrapy spider by name from the scraper directory."""
    scraper_dir = os.path.dirname(os.path.abspath(__file__))
    logger.info(f"Starting spider: {spider_name}")

    result = subprocess.run(
        [sys.executable, "-m", "scrapy", "crawl", spider_name],
        cwd=scraper_dir,
        capture_output=True,
        text=True
    )

    if result.returncode == 0:
        logger.info(f"Spider '{spider_name}' completed successfully.")
    else:
        logger.error(f"Spider '{spider_name}' failed with exit code {result.returncode}")
        logger.error(result.stderr[-2000:])  # last 2000 chars of error


if __name__ == "__main__":
    logger.info("=" * 60)
    logger.info("CareerSignal AI - Daily Scraper Job Started")
    logger.info(f"Timestamp: {datetime.now().isoformat()}")
    logger.info("=" * 60)

    spiders = ["remotive"]  # Add more spiders here as they are built

    for spider in spiders:
        run_spider(spider)

    logger.info("All spiders finished. Daily ingestion complete.")
