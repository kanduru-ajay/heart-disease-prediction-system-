import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import LoadingSpinner from '../components/LoadingSpinner'
import { predictionsAPI, reportsAPI } from '../services/api'

export default function Reports() {
  const [predictions, setPredictions] = useState([])
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([predictionsAPI.list(), reportsAPI.list()])
      .then(([p, r]) => {
        setPredictions(p.data.results || p.data)
        setReports(r.data.results || r.data)
      })
      .finally(() => setLoading(false))
  }, [])

  const generate = async (predictionId, format) => {
    try {
      const { data } = await reportsAPI.generate(predictionId, format)
      const { data: blob } = await reportsAPI.download(data.id)
      const url = window.URL.createObjectURL(new Blob([blob]))
      const a = document.createElement('a')
      a.href = url
      a.download = `report_${predictionId}.${format}`
      a.click()
      toast.success('Report downloaded')
    } catch {
      toast.error('Failed to generate report')
    }
  }

  if (loading) return <LoadingSpinner className="py-20" />

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Prediction Reports</h1>
        <p className="text-slate-500">Download PDF and CSV prediction reports</p>
      </div>

      <div className="card">
        <h3 className="mb-4 font-semibold">Generate New Report</h3>
        <div className="space-y-3">
          {predictions.length === 0 && <p className="text-slate-500">No predictions yet.</p>}
          {predictions.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <div>
                <p className="font-medium">Prediction #{p.id}</p>
                <p className="text-sm text-slate-500">
                  {p.risk_level} risk · {p.confidence_score}% confidence
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" className="btn-secondary text-xs" onClick={() => generate(p.id, 'pdf')}>
                  PDF
                </button>
                <button type="button" className="btn-secondary text-xs" onClick={() => generate(p.id, 'csv')}>
                  CSV
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {reports.length > 0 && (
        <div className="card">
          <h3 className="mb-4 font-semibold">Generated Reports</h3>
          <ul className="space-y-2 text-sm">
            {reports.map((r) => (
              <li key={r.id} className="flex justify-between border-b border-slate-100 py-2 dark:border-slate-800">
                <span>Report #{r.id} ({r.format.toUpperCase()}) — Prediction #{r.prediction}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
