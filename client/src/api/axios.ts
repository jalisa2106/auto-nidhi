// Standalone Demo Axios instance — all requests are served by the localStorage-backed mock adapter.
import axios from 'axios'
import { mockAdapter } from '../mock/mockAdapter'

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: false,
  adapter: mockAdapter,
})

// Attach demo token header if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 safely with HashRouter
const PUBLIC_PATHS = ['/', '/login', '/signup', '/forgot-password', '/reset-password']

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 &&
        error.config?.headers?.['X-Skip-Auth-Redirect'] !== 'true') {
      const currentHashPath = window.location.hash.replace(/^#/, '').split('?')[0] || '/'
      const isPublicPage = PUBLIC_PATHS.some(p => currentHashPath === p || currentHashPath.startsWith('/reset-password'))
      if (!isPublicPage) {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        window.location.hash = '#/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api
