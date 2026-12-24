import { request } from './client.js'

// Backend: backend/routes/appointmentRoutes.js (logged-in customers only).
// An appointment: { id, serviceId, serviceName, price, status, slotId, startAt, endAt,
//                   canCancel, createdAt, cancelledAt }

// Only the two IDs are sent. The server decides the customer, name and price.
export async function createAppointment({ serviceId, slotId }) {
  const data = await request({ method: 'post', url: '/appointments', data: { serviceId, slotId } })
  return data.appointment
}

export async function fetchMyAppointments() {
  const data = await request({ method: 'get', url: '/appointments/my' })
  return data.appointments
}

export async function cancelAppointment(appointmentId) {
  const data = await request({
    method: 'patch',
    url: `/appointments/${encodeURIComponent(appointmentId)}/cancel`,
  })
  return data.appointment
}
