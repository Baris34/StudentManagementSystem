import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api'

let authToken = null
let onUnauthorized = null

export function setAuthToken(token) {
  authToken = token || null
}

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

export const api = axios.create({
  baseURL,
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && onUnauthorized) {
      onUnauthorized()
    }
    return Promise.reject(error)
  },
)

function unwrap(response) {
  return response?.data?.data
}

export function getApiError(error) {
  return error?.response?.data?.message || error?.message || 'Unexpected error occurred'
}

export const authApi = {
  login: async (payload) => unwrap(await api.post('/auth/login', payload)),
  register: async (payload) => unwrap(await api.post('/auth/register', payload)),
}

export const studentsApi = {
  list: async () => unwrap(await api.get('/students')),
  getById: async (id) => unwrap(await api.get(`/students/${id}`)),
  getMe: async () => unwrap(await api.get('/students/me')),
  create: async (payload) => unwrap(await api.post('/students', payload)),
  update: async (id, payload) => unwrap(await api.put(`/students/${id}`, payload)),
  remove: async (id) => api.delete(`/students/${id}`),
}

export const examsApi = {
  list: async () => unwrap(await api.get('/exams')),
  create: async (payload) => unwrap(await api.post('/exams', payload)),
}

export const scoresApi = {
  list: async () => unwrap(await api.get('/scores')),
  create: async (payload) => unwrap(await api.post('/scores', payload)),
}

export const analyticsApi = {
  dashboard: async () => unwrap(await api.get('/analytics/dashboard')),
  classLevel: async () => unwrap(await api.get('/analytics/class')),
  studentLevel: async (id) => unwrap(await api.get(`/analytics/student/${id}`)),
}
