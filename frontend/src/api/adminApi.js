import { request } from './client.js'

// Admin endpoints: backend/routes/adminRoutes.js (logged-in admin only — the backend checks).

// { stats: { date, totalAppointments, todayAppointments, bookedAppointments,
//            completedAppointments, cancelledAppointments, activeServices } }
export async function fetchAdminStats() {
  const data = await request({ method: 'get', url: '/admin/stats' })
  return data.stats
}

// ----- Services -----
export async function fetchAdminServices(status = 'all') {
  const data = await request({ method: 'get', url: '/admin/services', params: { status } })
  return data.services
}

export async function createAdminService({ name, description, price, imageUrl }) {
  const data = await request({ method: 'post', url: '/admin/services', data: { name, description, price, imageUrl } })
  return data.service
}

// changes: any of { name, description, price, imageUrl, isActive }
export async function updateAdminService(serviceId, changes) {
  const data = await request({ method: 'patch', url: `/admin/services/${encodeURIComponent(serviceId)}`, data: changes })
  return data.service
}

// ----- Appointments -----
// filters: { status?, date?, page?, limit? } → { appointments, page, limit, total, totalPages }
export function fetchAdminAppointments(filters = {}) {
  const params = {}
  for (const [key, value] of Object.entries(filters)) {
    if (value !== '' && value !== undefined && value !== null) params[key] = value
  }
  return request({ method: 'get', url: '/admin/appointments', params })
}

// status: "completed" | "cancelled"
export async function updateAdminAppointmentStatus(appointmentId, status) {
  const data = await request({
    method: 'patch',
    url: `/admin/appointments/${encodeURIComponent(appointmentId)}/status`,
    data: { status },
  })
  return data.appointment
}

// ----- Slots -----
// → { date, slots: [{ id, startAt, endAt, isActive, isPast, booking }] }
export function fetchAdminSlots(dateKey) {
  return request({ method: 'get', url: '/admin/slots', params: { date: dateKey } })
}

// { date, startTime, endTime? } → { slots, createdCount, skippedCount }
export function createAdminSlots({ date, startTime, endTime }) {
  const body = { date, startTime }
  if (endTime) body.endTime = endTime
  return request({ method: 'post', url: '/admin/slots', data: body })
}

export async function updateAdminSlot(slotId, isActive) {
  const data = await request({ method: 'patch', url: `/admin/slots/${encodeURIComponent(slotId)}`, data: { isActive } })
  return data.slot
}
