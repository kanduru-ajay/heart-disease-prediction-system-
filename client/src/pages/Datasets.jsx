import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import LoadingSpinner from '../components/LoadingSpinner'
import { datasetsAPI } from '../services/api'

export default function Datasets() {
  const [datasets, setDatasets] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [name, setName] = useState('')
  const [file, setFile] = useState(null)

  const load = () => {
    datasetsAPI.list().then(({ data }) => setDatasets(data.results || data)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file) return toast.error('Select a CSV file')
    const formData = new FormData()
    formData.append('name', name || file.name)
    formData.append('file', file)
    setUploading(true)
    try {
      await datasetsAPI.upload(formData)
      toast.success('Dataset uploaded and analyzed')
      setFile(null)
      setName('')
      load()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  if (loading) return <LoadingSpinner className="py-20" />

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Dataset Management</h1>
        <p className="text-slate-500">Upload heart disease CSV datasets for ML training</p>
      </div>

      <form onSubmit={handleUpload} className="card space-y-4">
        <h3 className="font-semibold">Upload CSV Dataset</h3>
        <p className="text-sm text-slate-500">
          Use the sample file at <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">sample_data/heart_disease_dataset.csv</code>
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Dataset Name</label>
            <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Heart Disease 2024" />
          </div>
          <div>
            <label className="label">CSV File</label>
            <input type="file" accept=".csv" className="input-field" onChange={(e) => setFile(e.target.files[0])} required />
          </div>
        </div>
        <button type="submit" className="btn-primary" disabled={uploading}>
          {uploading ? 'Processing...' : 'Upload & Analyze'}
        </button>
      </form>

      <div className="card">
        <h3 className="mb-4 font-semibold">Your Datasets</h3>
        <div className="space-y-3">
          {datasets.length === 0 && <p className="text-slate-500">No datasets yet.</p>}
          {datasets.map((d) => (
            <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <div>
                <p className="font-semibold">{d.name}</p>
                <p className="text-sm text-slate-500">
                  {d.row_count} rows · {d.column_count} columns · {d.status}
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                d.status === 'ready' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
              }`}>
                {d.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
