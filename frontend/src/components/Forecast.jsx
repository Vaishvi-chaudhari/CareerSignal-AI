import { useState, useEffect } from 'react'
import axios from 'axios'
import { Rocket, TrendingUp, TrendingDown } from 'lucide-react'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000'

export default function Forecast({ refreshTrigger }) {
  const [emerging, setEmerging] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    axios.get(`${API_BASE}/forecast/emerging`)
      .then(res => {
        setEmerging(res.data)
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
      })
  }, [refreshTrigger])

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading AI forecasts...</div>
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-5xl mx-auto">
      <div className="bg-gradient-to-br from-indigo-900 to-violet-800 rounded-3xl p-10 text-white shadow-xl">

        <div>
          <div className="flex items-center mb-4">
            <Rocket className="w-8 h-8 text-amber-400 mr-3" />
            <h2 className="text-3xl font-extrabold tracking-tight">AI Skill Forecasts</h2>
          </div>
          <p className="text-indigo-100 max-w-2xl text-lg mb-8">
            Our Machine Learning models (Prophet) analyze historical posting trends to predict skill demand trajectories over the next 3 months.
          </p>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h3 className="text-xl font-bold mb-6 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-indigo-300" /> Projected Market Outlook
            </h3>

            <div className="space-y-3">
              {emerging.map((skill, index) => {
                const isPositive = skill.growth.startsWith('+')
                return (
                  <div key={skill.id} className="flex items-center justify-between bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-colors">
                    <div className="flex items-center">
                      <div className="bg-indigo-500/30 text-indigo-200 font-bold w-8 h-8 rounded-full flex items-center justify-center mr-4 shrink-0">
                        {index + 1}
                      </div>
                      <span className="font-semibold text-lg">{skill.name}</span>
                    </div>
                    <div className={`flex items-center font-bold px-3 py-1 rounded-full bg-white/95 ${
                      isPositive ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {isPositive
                        ? <TrendingUp className="w-4 h-4 mr-1.5" />
                        : <TrendingDown className="w-4 h-4 mr-1.5" />
                      }
                      {skill.growth}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
