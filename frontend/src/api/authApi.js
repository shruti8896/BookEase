import { request } from './client.js'

// Backend: backend/routes/authRoutes.js. Each returns { user } (safe profile fields only).

export function registerUser({ name, email, phone, password }) {
  return request({ method: 'post', url: '/auth/register', data: { name, email, phone, password } })
}

export function loginUser({ email, password }) {
  return request({ method: 'post', url: '/auth/login', data: { email, password } })
}

export function logoutUser() {
  return request({ method: 'post', url: '/auth/logout' })
}

export function fetchCurrentUser() {
  return request({ method: 'get', url: '/auth/me' })
}
