import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Register() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
  })
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.password_confirm) {
      toast.error('Passwords do not match')
      return
    }
    setLoading(true)
    try {
      await register(form)
      toast.success('Account created!')
      navigate('/dashboard')
    } catch (err) {
      if (!err.response) {
        toast.error('Cannot reach server. Start the backend on http://localhost:8000')
        return
      }
      const data = err.response.data
      const message =
        data?.password?.[0] ||
        data?.password_confirm?.[0] ||
        data?.username?.[0] ||
        data?.email?.[0] ||
        data?.non_field_errors?.[0] ||
        data?.detail ||
        (typeof data === 'object'
          ? Object.values(data).flat().find((v) => typeof v === 'string')
          : null) ||
        'Registration failed'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-50 via-white to-teal-50 p-4 dark:from-slate-950 dark:via-slate-900">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card w-full max-w-lg">
        <h1 className="mb-6 text-center text-2xl font-bold">Create Account</h1>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">Username</label>
            <input className="input-field" required value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Email</label>
            <input type="email" className="input-field" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label">First Name</label>
            <input className="input-field" value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
          </div>
          <div>
            <label className="label">Last Name</label>
            <input className="input-field" value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" className="input-field" required minLength={8} value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div>
            <label className="label">Confirm Password</label>
            <input type="password" className="input-field" required value={form.password_confirm}
              onChange={(e) => setForm({ ...form, password_confirm: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? <LoadingSpinner size="sm" /> : 'Register'}
            </button>
          </div>
        </form>
        <p className="mt-4 text-center text-sm text-slate-500">
          Already have an account? <Link to="/login" className="text-primary-600 font-semibold">Sign in</Link>
        </p>
      </motion.div>
    </div>
  )
}
