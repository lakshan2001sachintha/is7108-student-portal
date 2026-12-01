import axios from 'axios'

export const TOKEN_KEY = 'portal_token'

// One Axios instance for every REST call. Vite forwards /api to http://localhost:3000.
const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

// Request interceptor: attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response interceptor: if the token is invalid/expired, log the user out
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = error.config?.url?.includes('/auth/login')
    if (error.response?.status === 401 && !isLogin) {
      window.dispatchEvent(new Event('auth:expired'))
    }
    return Promise.reject(error)
  },
)

// Readable message from any API error
export function getErrorMessage(error) {
  if (error.response?.data?.message) return error.response.data.message
  if (error.code === 'ECONNABORTED') return 'The server took too long to respond'
  if (error.request && !error.response) return 'Cannot reach the server. Is the API running?'
  return error.message || 'Something went wrong'
}

// Field errors from a 400 validation response -> { fieldName: message }
export function getFieldErrors(error) {
  const list = error.response?.data?.errors || []
  return Object.fromEntries(list.map((e) => [e.field, e.message]))
}

export default api
