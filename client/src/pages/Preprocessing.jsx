import { useEffect, useState } from 'react'
import LoadingSpinner from '../components/LoadingSpinner'
import { datasetsAPI } from '../services/api'

export default function Preprocessing() {
  const [datasets, setDatasets] = useState([])
  const [selected, setSelected] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    datasetsAPI.list().then(({ data }) => {
      const list = (data.results || data).filter((d) => d.status === 'ready')
      setDatasets(list)
      if (list.length) setSelected(list[0].id)
    })
  }, [])

  useEffect(() => {
    if (!selected) return
    setLoading(true)
    datasetsAPI
      .analysis(selected)
      .then(({ data }) => setAnalysis(data))
      .finally(() => setLoading(false))
  }, [selected])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Data Preprocessing Dashboard</h1>
        <p className="text-slate-500">Automated analysis and AI preprocessing suggestions</p>
      </div>

      <div className="card">
        <label className="label">Select Dataset</label>
        <select className="input-field max-w-md" value={selected || ''} onChange={(e) => setSelected(Number(e.target.value))}>
          {datasets.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner className="py-12" />
      ) : analysis ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card">
            <h3 className="mb-4 font-semibold">Dataset Overview</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Rows</dt><dd className="font-medium">{analysis.row_count}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Columns</dt><dd className="font-medium">{analysis.column_count}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Missing Values</dt><dd className="font-medium">{Object.keys(analysis.missing_values || {}).length}</dd></div>
            </dl>
            <h4 className="mt-4 mb-2 text-sm font-semibold">Columns</h4>
            <div className="flex flex-wrap gap-1">
              {(analysis.columns || []).map((c) => (
                <span key={c} className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs dark:bg-slate-800">{c}</span>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="mb-4 font-semibold">AI Preprocessing Suggestions</h3>
            <ul className="space-y-2">
              {(analysis.suggestions || []).map((s, i) => (
                <li key={i} className="flex gap-2 rounded-lg bg-primary-50 p-3 text-sm dark:bg-primary-900/20">
                  <span>💡</span> {s}
                </li>
              ))}
            </ul>
          </div>

          {analysis.numeric_summary && (
            <div className="card lg:col-span-2">
              <h3 className="mb-4 font-semibold">Numeric Feature Summary</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b dark:border-slate-700">
                      <th className="py-2 text-left">Feature</th>
                      <th className="py-2 text-right">Mean</th>
                      <th className="py-2 text-right">Std</th>
                      <th className="py-2 text-right">Min</th>
                      <th className="py-2 text-right">Max</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(analysis.numeric_summary).map(([col, s]) => (
                      <tr key={col} className="border-b border-slate-100 dark:border-slate-800">
                        <td className="py-2 font-medium">{col}</td>
                        <td className="py-2 text-right">{s.mean?.toFixed(2)}</td>
                        <td className="py-2 text-right">{s.std?.toFixed(2)}</td>
                        <td className="py-2 text-right">{s.min?.toFixed(2)}</td>
                        <td className="py-2 text-right">{s.max?.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        <p className="text-slate-500">Upload a ready dataset to view preprocessing insights.</p>
      )}
    </div>
  )
}
