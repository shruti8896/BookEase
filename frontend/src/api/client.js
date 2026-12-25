import axios from 'axios'

// The ONE Axios instance used for every request to the BookEase backend.
// Components never call axios/fetch directly — they use the small files in src/api/.

// VITE_API_URL empty → "/api" (Vite dev proxy, or the hosting proxy in production).
// A full URL is allowed too; "/api" is added if it was left out, because every backend
// route lives under /api.
function getApiBaseUrl() {
  const configured = (import.meta.env.VITE_API_URL ?? '').trim().replace(/\/+$/, '')
  if (!configured) return '/api'
  return configured.endsWith('/api') ? configured : `${configured}/api`
}

export const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  withCredentials: true, // send the HTTP-only login cookie (the browser handles it; JS never sees it)
  // 70 s: the free Render backend sleeps when idle and needs about a minute to wake up, and an
  // AI Advisor request can take up to ~40 s (OpenAI timeout + one retry). Vercel's proxy waits 120 s.
  // A server that is really down still fails at once (connection refused / 502), not after 70 s.
  timeout: 70000,
  headers: { 'Content-Type': 'application/json' },
})

// Every backend response looks like { success, data } — return just `data`.
export async function request(config) {
  const response = await apiClient.request(config)
  return response.data.data
}
