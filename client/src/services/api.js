import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const refresh = localStorage.getItem('refresh_token')
      if (refresh) {
        try {
          const base = API_URL.endsWith('/api') ? API_URL.slice(0, -4) : API_URL.replace(/\/api\/?$/, '')
          const { data } = await axios.post(`${base}/api/auth/refresh/`, {
            refresh,
          })
          localStorage.setItem('access_token', data.access)
          original.headers.Authorization = `Bearer ${data.access}`
          return api(original)
        } catch {
          localStorage.clear()
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  },
)

export const authAPI = {
  register: (data) => api.post('/auth/register/', data),
  login: (data) => api.post('/auth/login/', data),
  logout: (refresh) => api.post('/auth/logout/', { refresh }),
  profile: () => api.get('/auth/profile/'),
}

export const patientsAPI = {
  list: () => api.get('/patients/'),
  create: (data) => api.post('/patients/', data),
  delete: (id) => api.delete(`/patients/${id}/`),
}

export const datasetsAPI = {
  list: () => api.get('/datasets/'),
  upload: (formData) =>
    api.post('/datasets/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  analysis: (id) => api.get(`/datasets/${id}/analysis/`),
}

export const modelsAPI = {
  list: () => api.get('/models/'),
  train: (data) => api.post('/train/', data),
  compare: () => api.get('/models/compare/'),
  activate: (id) => api.post(`/models/${id}/activate/`),
}

export const predictionsAPI = {
  list: () => api.get('/predictions/'),
  create: (data) => api.post('/predictions/', data),
}

export const reportsAPI = {
  list: () => api.get('/reports/'),
  generate: (predictionId, format) =>
    api.post('/reports/generate/', { prediction_id: predictionId, format }),
  download: (id) =>
    api.get(`/reports/${id}/download/`, { responseType: 'blob' }),
}

export const dashboardAPI = {
  stats: () => api.get('/dashboard/stats/'),
  admin: () => api.get('/admin/dashboard/'),
  activityLogs: () => api.get('/activity-logs/'),
}

export default api
