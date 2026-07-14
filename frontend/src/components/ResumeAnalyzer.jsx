import { useState } from 'react'
import axios from 'axios'
import { UploadCloud, CheckCircle, XCircle, ArrowRight } from 'lucide-react'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000'

export default function ResumeAnalyzer() {
  const [file, setFile] = useState(null)
  const [role, setRole] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [error, setError] = useState('')

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleAnalyze = async () => {
    if (!file || !role) {
      setError('Please provide both a resume PDF and a target role.')
      return
    }

    setLoading(true)
    setError('')

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await axios.post(`${API_BASE}/resume/analyze?target_role=${encodeURIComponent(role)}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setResults(res.data)
    } catch (err) {
      console.error(err)
      setError(err.response?.data?.detail || 'An error occurred during analysis.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
        <div className="flex flex-col items-center justify-center space-y-6">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full max-w-md px-4 py-3 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700 font-medium"
          >
            <option value="" disabled>Select Target Role</option>
            <option value="Data Scientist">Data Scientist</option>
            <option value="Machine Learning Engineer">Machine Learning Engineer</option>
            <option value="Data Analyst">Data Analyst</option>
            <option value="MLOps Engineer">MLOps Engineer</option>
            <option value="AI Researcher">AI Researcher</option>
            <option value="Applied Scientist">Applied Scientist</option>
            <option value="Data Engineer">Data Engineer</option>
            <option value="Software Engineer">Software Engineer</option>
            <option value="Deep Learning Engineer">Deep Learning Engineer</option>
            <option value="NLP Engineer">NLP Engineer</option>
            <option value="Business Intelligence Analyst">Business Intelligence Analyst</option>
          </select>

          <label className="w-full max-w-md flex flex-col items-center justify-center px-4 py-8 bg-slate-50 text-indigo-500 rounded-xl border-2 border-indigo-200 border-dashed cursor-pointer hover:bg-indigo-50 transition-colors">
            <UploadCloud className="w-10 h-10 mb-2 text-indigo-500" />
            <span className="font-medium">{file ? file.name : "Upload Resume (PDF)"}</span>
            <input type="file" className="hidden" accept=".pdf" onChange={handleFileChange} />
          </label>

          {error && <p className="text-rose-500 text-sm">{error}</p>}

          <button
            onClick={handleAnalyze}
            disabled={loading || !file || !role}
            className="w-full max-w-md bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-xl transition-colors flex justify-center items-center"
          >
            {loading ? "Analyzing..." : "Analyze Resume"}
            {!loading && <ArrowRight className="w-5 h-5 ml-2" />}
          </button>
        </div>
      </div>

      {results && (
        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 pb-8 border-b border-slate-100">
            <div>
              <h3 className="text-2xl font-bold text-slate-800">Match Score</h3>
              <p className="text-slate-500">Based on top 20 requested skills for {role}</p>
            </div>
            <div className="mt-4 md:mt-0 text-5xl font-extrabold text-indigo-600">
              {results.match_score}%
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="flex items-center text-lg font-semibold text-emerald-700 mb-4">
                <CheckCircle className="w-5 h-5 mr-2" /> You Have
              </h4>
              <div className="flex flex-wrap gap-2">
                {results.matched.length === 0 && <span className="text-slate-400 italic">No exact matches found.</span>}
                {results.matched.map(s => (
                  <span key={s} className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">{s}</span>
                ))}
              </div>
            </div>

            <div>
              <h4 className="flex items-center text-lg font-semibold text-rose-700 mb-4">
                <XCircle className="w-5 h-5 mr-2" /> Missing Skills (High Demand)
              </h4>
              <div className="flex flex-wrap gap-2">
                {results.missing.length === 0 && <span className="text-slate-400 italic">You have all top skills!</span>}
                {results.missing.map(s => (
                  <span key={s} className="px-3 py-1 bg-rose-100 text-rose-700 rounded-full text-sm font-medium">{s}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
