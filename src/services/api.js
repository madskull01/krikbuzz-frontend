import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
  || '/api'
const TOKEN_KEY = 'krikbuzz.auth.token'
const USER_KEY = 'krikbuzz.auth.user'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.localStorage.removeItem(TOKEN_KEY)
      window.localStorage.removeItem(USER_KEY)
      window.dispatchEvent(new CustomEvent('krikbuzz:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export default api
