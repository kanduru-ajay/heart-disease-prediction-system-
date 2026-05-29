import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import LoadingSpinner from '../components/LoadingSpinner'
import { MetricsBarChart, MetricsRadarChart } from '../charts/ModelMetricsChart'
import { datasetsAPI, modelsAPI } from '../services/api'

const ALGORITHMS = [
  { id: 'logistic_regression', label: 'Logistic Regression' },
  { id: 'random_forest', label: 'Random Forest' },
  { id: 'xgboost', label: 'XGBoost' },
  { id: 'decision_tree', label: 'Decision Tree' },
]

export default function Training() {
  const [datasets, setDatasets] = useState([])
  const [models, setModels] = useState([])
  const [datasetId, setDatasetId] = useState('')
  const [selected, setSelected] = useState(ALGORITHMS.map((a) => a.id))
  const [training, setTraining] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    const [ds, md] = await Promise.all([datasetsAPI.list(), modelsAPI.compare()])
    const dList = (ds.data.results || ds.data).filter((d) => d.status === 'ready')
    setDatasets(dList)
    if (dList.length && !datasetId) setDatasetId(String(dList[0].id))
    setModels(md.data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const toggleAlgo = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id],
    )
  }

  const handleTrain = async () => {
    if (!datasetId || !selected.length) return toast.error('Select dataset and algorithms')
    setTraining(true)
    try {
      await modelsAPI.train({
        dataset_id: Number(datasetId),
        algorithms: selected,
        test_size: 0.2,
      })
      toast.success('Models trained successfully!')
      load()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Training failed')
    } finally {
      setTraining(false)
    }
  }

  if (loading) return <LoadingSpinner className="py-20" />

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">ML Model Training</h1>
        <p className="text-slate-500">Train and compare Logistic Regression, Random Forest, XGBoost, Decision Tree</p>
      </div>

      <div className="card space-y-4">
        <div>
          <label className="label">Dataset</label>
          <select className="input-field max-w-md" value={datasetId} onChange={(e) => setDatasetId(e.target.value)}>
            {datasets.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Algorithms</label>
          <div className="flex flex-wrap gap-2">
            {ALGORITHMS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => toggleAlgo(a.id)}
                className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                  selected.includes(a.id)
                    ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/30'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
        <button type="button" className="btn-primary" onClick={handleTrain} disabled={training}>
          {training ? 'Training...' : 'Train Models'}
        </button>
      </div>

      {models.length > 0 && (
        <>
          <div className="card">
            <h3 className="mb-4 font-semibold">Model Comparison</h3>
            <MetricsBarChart models={models} />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            {models.slice(0, 2).map((m) => (
              <div key={m.id} className="card">
                <div className="mb-2 flex items-center justify-between">
                  <h4 className="font-semibold capitalize">{m.algorithm.replace(/_/g, ' ')}</h4>
                  {m.is_active && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-700">Active</span>
                  )}
                </div>
                <MetricsRadarChart model={m} />
                <div className="mt-4 grid grid-cols-5 gap-2 text-center text-xs">
                  {['accuracy', 'precision', 'recall', 'f1_score', 'roc_auc'].map((k) => (
                    <div key={k}>
                      <p className="text-slate-500 capitalize">{k.replace('_', ' ')}</p>
                      <p className="font-bold">{((m.metrics?.[k] || 0) * 100).toFixed(1)}%</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b dark:border-slate-700">
                  <th className="py-2 text-left">Model</th>
                  <th className="py-2 text-right">Accuracy</th>
                  <th className="py-2 text-right">Precision</th>
                  <th className="py-2 text-right">Recall</th>
                  <th className="py-2 text-right">F1</th>
                  <th className="py-2 text-right">ROC-AUC</th>
                </tr>
              </thead>
              <tbody>
                {models.map((m) => (
                  <tr key={m.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 font-medium capitalize">{m.algorithm.replace(/_/g, ' ')}</td>
                    <td className="py-2 text-right">{((m.metrics?.accuracy || 0) * 100).toFixed(1)}%</td>
                    <td className="py-2 text-right">{((m.metrics?.precision || 0) * 100).toFixed(1)}%</td>
                    <td className="py-2 text-right">{((m.metrics?.recall || 0) * 100).toFixed(1)}%</td>
                    <td className="py-2 text-right">{((m.metrics?.f1_score || 0) * 100).toFixed(1)}%</td>
                    <td className="py-2 text-right">{((m.metrics?.roc_auc || 0) * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
