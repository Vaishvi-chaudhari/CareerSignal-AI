import { useState, useEffect } from 'react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { UploadCloud, CheckCircle, XCircle, ArrowRight, Activity, TrendingUp, TrendingDown, Minus, RotateCw } from 'lucide-react'
import axios from 'axios'
import Trends from './components/Trends'
import Forecast from './components/Forecast'
import ResumeAnalyzer from './components/ResumeAnalyzer'
import About from './components/About'
import ErrorBoundary from './components/ErrorBoundary'
import Footer from './components/Footer'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000'

export default function App() {
  const [activeTab, setActiveTab] = useState('Dashboard')
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  // Scroll listener / Intersection Observer for Scroll Spy
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['Dashboard', 'Trends', 'Forecast', 'Resume Check', 'About']
      const scrollPosition = window.scrollY + window.innerHeight / 3

      for (const sectionId of sections) {
        const element = document.getElementById(sectionId)
        if (element) {
          const top = element.offsetTop
          const height = element.offsetHeight
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveTab(sectionId)
            break
          }
        }
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToSection = (tab) => {
    setActiveTab(tab)
    const element = document.getElementById(tab)
    if (element) {
      const navHeight = 80 // account for sticky nav
      const elementPosition = element.getBoundingClientRect().top
      const offsetPosition = elementPosition + window.pageYOffset - navHeight

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      })
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center cursor-pointer" onClick={() => scrollToSection('Dashboard')}>
              <Activity className="h-6 w-6 text-indigo-600 mr-2" />
              <span className="font-bold text-xl tracking-tight">CareerSignal AI</span>
            </div>
            <div className="hidden md:flex space-x-8">
              {['Dashboard', 'Trends', 'Forecast', 'Resume Check', 'About'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => scrollToSection(tab)}
                  className={`nav-button ${activeTab === tab
                    ? 'border-indigo-600 text-indigo-600 font-semibold'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-all`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm text-slate-500">
                Hey, <span className="font-medium text-indigo-600 ml-1">Vaishvi</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-24">
        {/* Sticky Breadcrumb indicator */}
        <div className="sticky top-16 z-40 bg-white py-3 border-b border-slate-200 text-sm text-slate-500 uppercase tracking-wider font-semibold flex items-center shadow-sm px-4">
          <span>Current Section / <span className="text-indigo-600 font-bold">{activeTab}</span></span>
        </div>

        <section id="Dashboard" className="scroll-mt-28 pt-2">
          <ErrorBoundary>
            <Dashboard 
              scrollToSection={scrollToSection} 
              onRefreshCompleted={() => setRefreshTrigger(prev => prev + 1)} 
            />
          </ErrorBoundary>
        </section>

        <section id="Trends" className="scroll-mt-28 pt-8 border-t border-slate-200">
          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Skill Trends</h2>
            <p className="text-slate-600 mt-1">4-week moving average demand trajectories for top skills.</p>
          </div>
          <ErrorBoundary>
            <Trends refreshTrigger={refreshTrigger} />
          </ErrorBoundary>
        </section>

        <section id="Forecast" className="scroll-mt-28 pt-8 border-t border-slate-200">
          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Demand Forecasting</h2>
            <p className="text-slate-600 mt-1">Machine learning projections for skill demand trajectories next month.</p>
          </div>
          <ErrorBoundary>
            <Forecast refreshTrigger={refreshTrigger} />
          </ErrorBoundary>
        </section>

        <section id="Resume Check" className="scroll-mt-28 pt-8 border-t border-slate-200">
          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Resume Skill-Gap Analyzer</h2>
            <p className="text-slate-600 mt-1">Upload your PDF resume to compare your skills against live market requirements.</p>
          </div>
          <ErrorBoundary>
            <ResumeAnalyzer />
          </ErrorBoundary>
        </section>

        <section id="About" className="scroll-mt-28 pt-8 border-t border-slate-200 pb-16">
          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">About CareerSignal AI</h2>
            <p className="text-slate-600 mt-1">Project architecture, data sources, and developer credits.</p>
          </div>
          <ErrorBoundary>
            <About />
          </ErrorBoundary>
        </section>
      </main>
    <Footer />
    </div>
  )
}

function formatRelativeTime(dateString) {
  if (!dateString || dateString === '-' || dateString === 'N/A') return 'N/A';
  
  // Replace space with T to make it standard ISO for cross-browser parsing
  const formattedString = dateString.includes(' ') ? dateString.replace(' ', 'T') : dateString;
  const lastUpdatedDate = new Date(formattedString);
  const now = new Date();
  
  const diffMs = now.getTime() - lastUpdatedDate.getTime();
  if (isNaN(diffMs)) return 'N/A';
  
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffMonths = Math.floor(diffDays / 30);
  const diffYears = Math.floor(diffDays / 365);
  
  if (diffSecs < 10) return 'just now';
  if (diffSecs < 60) return `${diffSecs} seconds ago`;
  if (diffMins === 1) return '1 minute ago';
  if (diffMins < 60) return `${diffMins} minutes ago`;
  if (diffHours === 1) return '1 hour ago';
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays === 1) return 'yesterday';
  if (diffDays < 30) return `${diffDays} days ago`;
  if (diffMonths === 1) return '1 month ago';
  if (diffMonths < 12) return `${diffMonths} months ago`;
  if (diffYears === 1) return '1 year ago';
  return `${diffYears} years ago`;
}

function Dashboard({ scrollToSection, onRefreshCompleted }) {
  const [stats, setStats] = useState({ jobs_scraped_today: 0, skills_tracked: 0, last_updated: '-' })
  const [topSkills, setTopSkills] = useState([])
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [relativeTime, setRelativeTime] = useState('N/A')

  const fetchStatsAndSkills = () => {
    return Promise.all([
      axios.get(`${API_BASE}/jobs/stats`).then(res => setStats(res.data)),
      axios.get(`${API_BASE}/skills/top?limit=20`).then(res => setTopSkills(res.data))
    ]).catch(err => console.error("Error fetching stats:", err))
  }

  useEffect(() => {
    fetchStatsAndSkills()
  }, [])

  useEffect(() => {
    const updateTime = () => {
      setRelativeTime(formatRelativeTime(stats.last_updated))
    }
    
    updateTime()
    const interval = setInterval(updateTime, 5000)
    
    return () => clearInterval(interval)
  }, [stats.last_updated])

  const handleRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true)
    try {
      const res = await axios.post(`${API_BASE}/jobs/refresh`)
      setStats({
        jobs_scraped_today: res.data.jobs_scraped_today,
        skills_tracked: res.data.skills_tracked,
        last_updated: res.data.last_updated
      })
      
      // Also refetch top skills to update UI immediately
      const skillsRes = await axios.get(`${API_BASE}/skills/top?limit=20`)
      setTopSkills(skillsRes.data)

      // Notify parent to refresh Trends and Forecast components
      if (onRefreshCompleted) {
        onRefreshCompleted()
      }
    } catch (err) {
      console.error("Error refreshing jobs:", err)
      alert("Failed to refresh jobs: " + (err.response?.data?.detail || err.message))
    } finally {
      setIsRefreshing(false)
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Hero Section */}
      <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
            <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight mb-2">
              Know what the market wants.
            </h1>
            <h2 className="text-5xl font-extrabold text-indigo-500 tracking-tight mb-6">
              Bridge the gap before it costs you.
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mb-8">
              Live skill intelligence from 200+ job postings scraped daily - trends, forecasts, and your personal resume gap score.
            </p>
            <div className="flex space-x-4">
              <button onClick={() => scrollToSection('Trends')} className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-6 rounded-lg transition-colors">
                View live trends
              </button>
              <button onClick={() => scrollToSection('Resume Check')} className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium py-2 px-6 rounded-lg transition-colors">
                Analyze resume
              </button>
            </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard label="Jobs tracked" value={stats.jobs_scraped_today} />
        <StatCard label="Skills tracked" value={stats.skills_tracked} />
        <StatCard 
          label="Last updated" 
          value={relativeTime} 
          actionButton={
            <button 
              onClick={handleRefresh}
              disabled={isRefreshing}
              className={`p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 transition-all cursor-pointer flex items-center justify-center ${isRefreshing ? 'cursor-not-allowed text-indigo-500' : ''}`}
              title="Run live scraper check for remote jobs"
            >
              <RotateCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`} />
            </button>
          }
        />
      </div>

      {/* Chart Section */}
      <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-slate-700">Top 20 Skills Right Now</h3>
        </div>

        <div className="h-[640px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topSkills} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 14, fontWeight: 500 }} width={120} />
              <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, actionButton }) {
  return (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative min-h-[110px]">
            <div className="text-sm font-medium text-slate-500 mb-2 uppercase tracking-wide flex justify-between items-center w-full">
              <span>{label}</span>
              {actionButton && <div>{actionButton}</div>}
            </div>
            <div className="text-3xl font-bold text-indigo-500">{value}</div>
          </div>
  )
}
