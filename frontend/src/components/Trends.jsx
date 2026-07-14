import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import axios from 'axios'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000'

export default function Trends({ refreshTrigger }) {
  const [trends, setTrends] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    axios.get(`${API_BASE}/skills/trending?limit=10`)
      .then(res => {
        setTrends(res.data)
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
      })
  }, [refreshTrigger])

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading skill trends...</div>
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {trends.map((skill, idx) => (
            <div key={idx} className="bg-slate-50 rounded-xl p-6 border border-slate-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg text-slate-700">{skill.name}</h3>
                <div className={`flex items-center text-sm font-medium px-2.5 py-1 rounded-full ${skill.trend === 'Rising' ? 'bg-emerald-100 text-emerald-700' :
                    skill.trend === 'Declining' ? 'bg-rose-100 text-rose-700' : 'bg-slate-200 text-slate-700'
                  }`}>
                  {skill.trend === 'Rising' && <TrendingUp className="w-4 h-4 mr-1" />}
                  {skill.trend === 'Declining' && <TrendingDown className="w-4 h-4 mr-1" />}
                  {skill.trend === 'Stable' && <Minus className="w-4 h-4 mr-1" />}
                  {skill.trend}
                </div>
              </div>
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={skill.data}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <YAxis hide domain={['auto', 'auto']} />
                    <Tooltip
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      labelStyle={{ color: '#64748b', fontWeight: 500, marginBottom: '4px' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="uv"
                      stroke={skill.trend === 'Declining' ? '#f43f5e' : '#8b5cf6'}
                      strokeWidth={3}
                      dot={{ r: 4, fill: skill.trend === 'Declining' ? '#f43f5e' : '#8b5cf6', strokeWidth: 0 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
