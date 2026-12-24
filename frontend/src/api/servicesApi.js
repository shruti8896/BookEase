import { request } from './client.js'

// Backend: backend/routes/serviceRoutes.js (public).
// A service: { id, name, description, price, durationMinutes, imageUrl }

export async function fetchServices() {
  const data = await request({ method: 'get', url: '/services' })
  return data.services
}
