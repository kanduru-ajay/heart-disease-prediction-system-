import { useEffect, useState } from 'react'
import LoadingSpinner from '../components/LoadingSpinner'
import { MetricsBarChart, RiskDoughnutChart } from '../charts/ModelMetricsChart'
import { dashboardAPI, modelsAPI } from '../services/api'

export default function Analytics() {
  const [stats, setStats] = useState(null)
  const [models, setModels] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([dashboardAPI.stats(), modelsAPI.compare()])
      .then(([s, m]) => {
        setStats(s.data)
        setModels(m.data)
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner className="py-20" />

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
        <p className="text-slate-500">Interactive charts and prediction analytics</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h3 className="mb-4 font-semibold">Prediction Risk Distribution</h3>
          <RiskDoughnutChart distribution={stats?.risk_distribution} />
        </div>
        <div className="card">
          <h3 className="mb-4 font-semibold">Disease vs Normal</h3>
          <div className="flex h-64 items-end justify-center gap-8">
            <div className="text-center">
              <div
                className="w-20 rounded-t-xl bg-rose-500 transition-all"
                style={{ height: `${Math.max(20, (stats?.disease_positive || 0) * 20)}px` }}
              />
              <p className="mt-2 text-sm font-medium">At Risk</p>
              <p className="text-2xl font-bold">{stats?.disease_positive || 0}</p>
            </div>
            <div className="text-center">
              <div
                className="w-20 rounded-t-xl bg-emerald-500 transition-all"
                style={{ height: `${Math.max(20, (stats?.disease_negative || 0) * 20)}px` }}
              />
              <p className="mt-2 text-sm font-medium">Normal</p>
              <p className="text-2xl font-bold">{stats?.disease_negative || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {models.length > 0 && (
        <div className="card">
          <h3 className="mb-4 font-semibold">ML Model Performance Comparison</h3>
          <MetricsBarChart models={models} />
        </div>
      )}
    </div>
  )
}
