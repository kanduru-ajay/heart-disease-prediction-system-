import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import LoadingSpinner from '../components/LoadingSpinner'
import StatCard from '../components/StatCard'
import { useAuth } from '../context/AuthContext'
import { dashboardAPI } from '../services/api'

export default function Admin() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.is_staff) {
      dashboardAPI.admin().then(({ data }) => setData(data)).finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [user])

  if (!user?.is_staff) return <Navigate to="/dashboard" replace />
  if (loading) return <LoadingSpinner className="py-20" />

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-slate-500">System-wide analytics and user management overview</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Users" value={data?.total_users ?? 0} icon="👥" />
        <StatCard title="Total Predictions" value={data?.total_predictions ?? 0} icon="🔬" color="teal" />
        <StatCard title="Datasets" value={data?.total_datasets ?? 0} icon="📁" color="amber" />
        <StatCard title="ML Models" value={data?.total_models ?? 0} icon="🧠" color="rose" />
      </div>

      <div className="card">
        <h3 className="mb-4 font-semibold">Users Overview</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b dark:border-slate-700">
                <th className="py-2 text-left">Username</th>
                <th className="py-2 text-left">Email</th>
                <th className="py-2 text-right">Predictions</th>
                <th className="py-2 text-right">Datasets</th>
                <th className="py-2 text-center">Staff</th>
              </tr>
            </thead>
            <tbody>
              {(data?.users_overview || []).map((u) => (
                <tr key={u.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-2">{u.username}</td>
                  <td className="py-2">{u.email}</td>
                  <td className="py-2 text-right">{u.prediction_count}</td>
                  <td className="py-2 text-right">{u.dataset_count}</td>
                  <td className="py-2 text-center">{u.is_staff ? '✓' : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3 className="mb-4 font-semibold">Recent Activity Logs</h3>
        <ul className="space-y-2 text-sm">
          {(data?.recent_activity || []).map((log) => (
            <li key={log.id} className="flex justify-between gap-4 border-b border-slate-100 py-2 dark:border-slate-800">
              <span>
                <span className="font-medium">{log.action_type}</span> — {log.description}
              </span>
              <span className="shrink-0 text-slate-500">{log.username || 'system'}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
