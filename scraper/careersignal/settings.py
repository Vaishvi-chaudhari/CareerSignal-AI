# Scrapy settings for CareerSignal AI project

BOT_NAME = "careersignal"

SPIDER_MODULES = ["careersignal.spiders"]
NEWSPIDER_MODULE = "careersignal.spiders"

# Ethical scraping: identify our bot
USER_AGENT = "CareerSignal-AI-Bot/1.0 (Academic Research Project)"

# Obey robots.txt rules - always
ROBOTSTXT_OBEY = True

# Rate limiting (be a good citizen)
DOWNLOAD_DELAY = 2            # seconds between requests
CONCURRENT_REQUESTS = 4       # max simultaneous requests
CONCURRENT_REQUESTS_PER_DOMAIN = 2

# AutoThrottle - auto-adjusts delay based on server latency
AUTOTHROTTLE_ENABLED = True
AUTOTHROTTLE_START_DELAY = 2
AUTOTHROTTLE_MAX_DELAY = 10
AUTOTHROTTLE_TARGET_CONCURRENCY = 1.0

# HTTP Caching - prevents re-downloading unchanged pages
HTTPCACHE_ENABLED = True
HTTPCACHE_EXPIRATION_SECS = 3600
HTTPCACHE_DIR = "httpcache"

# Output
FEED_EXPORT_ENCODING = "utf-8"
LOG_LEVEL = "INFO"

# Fingerprinting
REQUEST_FINGERPRINTER_IMPLEMENTATION = "2.7"
TWISTED_REACTOR = "twisted.internet.asyncioreactor.AsyncioSelectorReactor"
