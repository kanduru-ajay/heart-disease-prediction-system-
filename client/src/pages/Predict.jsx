import { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import LoadingSpinner from '../components/LoadingSpinner'
import { predictionsAPI, reportsAPI } from '../services/api'

const initialForm = {
  age: 55,
  gender: 'male',
  blood_pressure: 130,
  cholesterol: 250,
  heart_rate: 150,
  chest_pain_type: 'typical_angina',
  ecg_results: 'normal',
  blood_sugar: false,
  exercise_angina: false,
}

export default function Predict() {
  const [form, setForm] = useState(initialForm)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((f) => ({
      ...f,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)
    try {
      const { data } = await predictionsAPI.create(form)
      setResult(data)
      toast.success('Prediction complete')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Prediction failed. Train a model first.')
    } finally {
      setLoading(false)
    }
  }

  const downloadReport = async (format) => {
    try {
      const { data: report } = await reportsAPI.generate(result.id, format)
      const { data: blob } = await reportsAPI.download(report.id)
      const url = window.URL.createObjectURL(new Blob([blob]))
      const a = document.createElement('a')
      a.href = url
      a.download = `prediction_${result.id}.${format}`
      a.click()
      toast.success(`${format.toUpperCase()} report downloaded`)
    } catch {
      toast.error('Report generation failed')
    }
  }

  const riskColors = {
    low: 'from-emerald-500 to-teal-600',
    medium: 'from-amber-500 to-orange-600',
    high: 'from-rose-500 to-red-600',
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Heart Disease Risk Prediction</h1>
        <p className="text-slate-500">Real-time ML assessment with AI medical insights</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className="card space-y-4">
          <h3 className="font-semibold">Patient Medical Data</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Age</label>
              <input type="number" name="age" className="input-field" value={form.age} onChange={handleChange} required />
            </div>
            <div>
              <label className="label">Gender</label>
              <select name="gender" className="input-field" value={form.gender} onChange={handleChange}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Blood Pressure (mmHg)</label>
              <input type="number" name="blood_pressure" className="input-field" value={form.blood_pressure} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Cholesterol (mg/dl)</label>
              <input type="number" name="cholesterol" className="input-field" value={form.cholesterol} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Heart Rate (bpm)</label>
              <input type="number" name="heart_rate" className="input-field" value={form.heart_rate} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Chest Pain Type</label>
              <select name="chest_pain_type" className="input-field" value={form.chest_pain_type} onChange={handleChange}>
                <option value="typical_angina">Typical Angina</option>
                <option value="atypical_angina">Atypical Angina</option>
                <option value="non_anginal">Non-Anginal</option>
                <option value="asymptomatic">Asymptomatic</option>
              </select>
            </div>
            <div>
              <label className="label">ECG Results</label>
              <select name="ecg_results" className="input-field" value={form.ecg_results} onChange={handleChange}>
                <option value="normal">Normal</option>
                <option value="st_t_abnormality">ST-T Abnormality</option>
                <option value="lv_hypertrophy">LV Hypertrophy</option>
              </select>
            </div>
            <div className="flex flex-col gap-3 sm:col-span-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" name="blood_sugar" checked={form.blood_sugar} onChange={handleChange} />
                <span className="text-sm">Fasting Blood Sugar &gt; 120 mg/dl</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="exercise_angina" checked={form.exercise_angina} onChange={handleChange} />
                <span className="text-sm">Exercise Induced Angina</span>
              </label>
            </div>
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? <LoadingSpinner size="sm" /> : 'Predict Heart Disease Risk'}
          </button>
        </form>

        <div>
          {result ? (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className={`card bg-gradient-to-br ${riskColors[result.risk_level]} text-white`}>
                <p className="text-sm opacity-90">Assessment Result</p>
                <h2 className="mt-2 text-3xl font-bold">
                  {result.has_heart_disease ? 'Heart Disease Risk Detected' : 'No Significant Risk'}
                </h2>
                <div className="mt-4 flex gap-6">
                  <div>
                    <p className="text-xs opacity-80">Confidence</p>
                    <p className="text-2xl font-bold">{result.confidence_score}%</p>
                  </div>
                  <div>
                    <p className="text-xs opacity-80">Risk Level</p>
                    <p className="text-2xl font-bold uppercase">{result.risk_level}</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <h4 className="mb-2 font-semibold">AI Medical Insights</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400">{result.insights}</p>
              </div>

              <div className="card">
                <h4 className="mb-2 font-semibold">Recommendations</h4>
                <ul className="space-y-2 text-sm">
                  {(result.recommendations || []).map((r, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-primary-500">✓</span> {r}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex gap-2">
                <button type="button" className="btn-secondary" onClick={() => downloadReport('pdf')}>
                  Download PDF
                </button>
                <button type="button" className="btn-secondary" onClick={() => downloadReport('csv')}>
                  Download CSV
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="card flex h-full min-h-[300px] items-center justify-center text-slate-500">
              Submit patient data to receive AI-powered risk assessment
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
