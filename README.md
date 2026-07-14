# CareerSignal AI Platform

CareerSignal AI is a high-fidelity, end-to-end skill intelligence and resume optimization platform designed for modern tech workers. It crawls live tech job postings daily, processes them using Natural Language Processing (NLP) to extract required skills, generates future demand projections using Machine Learning (ML), and evaluates candidate resumes for match scoring and gap analysis.

---

## 🏛️ System Architecture

```mermaid
graph TD
    A[Remotive API / Scrapy Spider] -->|Daily Scrape & Parsing| B[(PostgreSQL Database)]
    C[Historical Kaggle CSVs] -->|Seeding Script| B
    B -->|Text Corpus| D[NLP Pipeline: spaCy PhraseMatcher]
    D -->|Extracted Skills| B
    B -->|Weekly Aggregations| E[ML Engine: Facebook Prophet]
    E -->|Growth Projections| B
    B -->|API Requests| F[FastAPI Backend]
    G[PDF Resume Upload] -->|PyMuPDF Parser| F
    F -->|TF-IDF Cosine Similarity| H[Resume Skill-Gap Score]
    F -->|Live Trends / Forecasts| I[React Frontend Dashboard]
```

---

## 🚀 Key Features

1. **Continuous Scroll Dashboard:** Unified, scroll-spy-driven SPA interface highlighting where you are in real-time.
2. **Interactive Live Refresh:** Real-time refresh button triggering Scrapy spiders synchronously to fetch current jobs, extract skills, and recalculate metrics immediately.
3. **Data Density Visualization:** Recharts horizontal bar chart visualizing the top 20 most in-demand skills in the market.
4. **Historical Skill Trends:** 4-week historical moving average demand curves showing trajectories (Rising, Declining, Stable).
5. **AI-Powered Forecasting:** Facebook Prophet ML model forecasting the growth rate of emerging skills next month.
6. **Resume Skill-Gap Analyzer:** Core matching engine parsing PDF resumes and performing cosine similarity indexing against live target role requirements.

---

## 🛠️ Tech Stack & Structure

- **Backend:** FastAPI, Python, SQLAlchemy ORM, spaCy (PhraseMatcher), Facebook Prophet, PyMuPDF.
- **Frontend:** React 18, Vite, Tailwind CSS v4, Recharts, Lucide React.
- **Database & Services:** PostgreSQL 15, Docker Compose.
- **Scraper:** Scrapy Framework, Scrapy AutoThrottle, User-Agent rotation.

```
📁 CareerSignal-Project
├── 📁 backend              # FastAPI Application & Database models
│   ├── database.py         # SQLAlchemy engine setup
│   ├── main.py             # API routes (Stats, Top Skills, Trends, Refresh, Resume Matcher)
│   ├── models.py           # DB tables (jobs, skills, job_skills, forecasts)
│   ├── nlp.py              # spaCy PhraseMatcher engine
│   └── seed.py             # DB seeder for jobs/skills/job_skills
├── 📁 frontend             # React App
│   ├── vercel.json         # Deployment configuration for Vercel SPA routing
│   └── src
│       ├── components      # Dashboard, Trends, Forecast, ResumeAnalyzer, About, ErrorBoundary
│       └── App.jsx         # Main Layout (Smooth scroll + Scroll Spy)
├── 📁 scraper              # Scrapy Spider Project
│   └── careersignal        # Spiders (remotive_spider.py) and ethical settings
├── 📁 notebooks            # Research & Exploratory Data Analysis
│   └── EDA.ipynb           # EDA Notebook for Job Data analysis
└── docker-compose.yml      # Multi-container PostgreSQL orchestration
```

---

## ⚙️ Setup & Local Running

### Prerequisites
- Python 3.10+
- Node.js 18+
- Docker Desktop (for PostgreSQL)

---

### Step 1: Initialize the Database
1. Open Docker Desktop.
2. In the project root directory, run:
   ```bash
   docker-compose up -d
   ```
   *This starts the PostgreSQL instance on port `5432`.*

---

### Step 2: Set up the Backend
1. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
2. Install dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```
3. Seed the database with historical data:
   ```bash
   python backend/seed.py
   ```
4. Start the FastAPI server:
   ```bash
   cd backend
   python -m uvicorn main:app --port 8000
   ```
   *The backend will be running at `http://127.0.0.1:8000`.*

---

### Step 3: Set up the Frontend
1. Open a new terminal window/tab and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   *The frontend will be running at `http://localhost:5173`.*

---

## 🌐 Production Deployment Guide

### Database & Backend (Render)
1. Deploy a **Render PostgreSQL** database.
2. Deploy the `backend/` directory as a **Web Service** on Render.
3. Configure the environment variables:
   - `DATABASE_URL`: `postgresql://...` (your Render PostgreSQL connection string)
4. Set the build command:
   ```bash
   pip install -r requirements.txt && python -m spacy download en_core_web_sm
   ```
5. Set the start command:
   ```bash
   python -m uvicorn main:app --host 0.0.0.0 --port $PORT
   ```

### Frontend (Vercel)
1. Link your repository to **Vercel**.
2. Select the `frontend` folder as the root directory.
3. Configure the build settings:
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Set the environment variable:
   - `VITE_API_BASE`: `https://your-backend.onrender.com`

---

## 🔒 Ethical Data Harvesting & Compliance
To comply with remote job board terms of services and web scraping best practices:
- **API First:** The scraper queries Remotive's official public JSON API, avoiding raw HTML scraping.
- **AutoThrottle:** Configured to dynamically delay requests based on server load.
- **User-Agent:** Standardized header naming `CareerSignalAI/1.0 (Contact: vaishvi.chaudhari@careersignal.ai)`.

---

## 👤 Developer Credits
**Vaishvi Chaudhari**
- [GitHub](https://github.com/Vaishvi-chaudhari)
- [LinkedIn](https://www.linkedin.com/in/vaishvi-chaudhari-621600272/)
