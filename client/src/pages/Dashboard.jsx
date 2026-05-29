import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { RiskDoughnutChart } from '../charts/ModelMetricsChart'
import { dashboardAPI } from '../services/api'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardAPI.stats().then(({ data }) => setStats(data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner className="py-20" />

  return (
    <div className="animate-fade-in space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Clinical Dashboard</h1>
        <p className="text-slate-500">Overview of predictions, patients, and model performance</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Predictions" value={stats?.total_predictions ?? 0} icon="🔬" color="primary" />
        <StatCard title="Patients" value={stats?.total_patients ?? 0} icon="👤" color="teal" />
        <StatCard title="Datasets" value={stats?.total_datasets ?? 0} icon="📁" color="amber" />
        <StatCard
          title="Avg Confidence"
          value={`${(stats?.avg_confidence || 0).toFixed(1)}%`}
          icon="📊"
          color="rose"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
          <h3 className="mb-4 font-semibold">Risk Level Distribution</h3>
          <RiskDoughnutChart distribution={stats?.risk_distribution} />
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
          <h3 className="mb-4 font-semibold">Quick Actions</h3>
          <div className="grid gap-3">
            {[
              { to: '/predict', label: 'New Prediction', desc: 'Assess patient risk in real-time' },
              { to: '/datasets', label: 'Upload Dataset', desc: 'Import CSV for model training' },
              { to: '/training', label: 'Train Models', desc: 'Run ML algorithms comparison' },
              { to: '/analytics', label: 'View Analytics', desc: 'Interactive charts & metrics' },
            ].map((a) => (
              <Link
                key={a.to}
                to={a.to}
                className="rounded-xl border border-slate-200 p-4 transition hover:border-primary-300 hover:bg-primary-50 dark:border-slate-700 dark:hover:bg-primary-900/20"
              >
                <p className="font-semibold">{a.label}</p>
                <p className="text-sm text-slate-500">{a.desc}</p>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="card">
        <h3 className="mb-4 font-semibold">Recent Predictions</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left dark:border-slate-700">
                <th className="pb-2">ID</th>
                <th className="pb-2">Risk</th>
                <th className="pb-2">Result</th>
                <th className="pb-2">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {(stats?.recent_predictions || []).map((p) => (
                <tr key={p.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-2">#{p.id}</td>
                  <td>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        p.risk_level === 'high'
                          ? 'bg-rose-100 text-rose-700'
                          : p.risk_level === 'medium'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {p.risk_level}
                    </span>
                  </td>
                  <td>{p.has_heart_disease ? 'At Risk' : 'Normal'}</td>
                  <td>{p.confidence_score}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
