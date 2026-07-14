import { Database, Brain, Rocket, Code } from 'lucide-react'

export default function About() {
  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-500 py-8">
      <div className="text-center space-y-4">
        <p className="text-xl text-slate-600 max-w-2xl mx-auto">
          An end-to-end AI-powered job market intelligence platform built to solve the cold-start problem in tech hiring.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <Database className="w-10 h-10 text-indigo-500 mb-4" />
          <h3 className="text-xl font-bold text-slate-800 mb-2">Data Ingestion Engine</h3>
          <p className="text-slate-600">
            Automated scrapers powered by Scrapy pull in live job postings daily, storing structured data efficiently in PostgreSQL. The platform is pre-seeded with 50,000+ historical records.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <Brain className="w-10 h-10 text-rose-500 mb-4" />
          <h3 className="text-xl font-bold text-slate-800 mb-2">NLP Skill Extraction</h3>
          <p className="text-slate-600">
            A custom spaCy PhraseMatcher pipeline parses raw, unstructured job descriptions and candidate resumes, extracting over 6,000 distinct normalized technical skills.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <Rocket className="w-10 h-10 text-amber-500 mb-4" />
          <h3 className="text-xl font-bold text-slate-800 mb-2">Predictive Forecasting</h3>
          <p className="text-slate-600">
            Time-series machine learning models via Facebook Prophet analyze historical demand to accurately forecast which technologies will surge in the next quarter.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <Code className="w-10 h-10 text-emerald-500 mb-4" />
          <h3 className="text-xl font-bold text-slate-800 mb-2">Modern Stack</h3>
          <p className="text-slate-600">
            A lightning-fast FastAPI backend serves data to a highly responsive React 18 & Tailwind CSS frontend, visualized beautifully using Recharts.
          </p>
        </div>
      </div>


    </div>
  )
}
