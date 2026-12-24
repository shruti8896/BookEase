// TEMPORARY (mock data): simulates the appointments API until the backend exists (Phase 10–11).
// Data lives in memory only, so it resets when the page is reloaded.

import { services, SLOT_MINUTES } from '../data/services.js'
import { addDaysToDateKey, dayOfWeek, istDateTimeToDate, todayDateKeyIST } from '../utils/dates.js'
import { wait } from './wait.js'

// The salon is closed on Sundays, so move mock dates to the next open day.
function openDayFromToday(offsetDays) {
  let dateKey = addDaysToDateKey(todayDateKeyIST(), offsetDays)
  while (dayOfWeek(dateKey) === 0) dateKey = addDaysToDateKey(dateKey, 1)
  return dateKey
}

function buildAppointment(id, serviceId, startAt, status) {
  const service = services.find((item) => item.id === serviceId)
  return {
    id,
    serviceId,
    serviceName: service.name, // snapshot of name and price at booking time
    servicePrice: service.price,
    startAt: startAt.toISOString(),
    endAt: new Date(startAt.getTime() + SLOT_MINUTES * 60 * 1000).toISOString(),
    status, // "booked" | "completed" | "cancelled"
  }
}

// Dates are relative to today so the "upcoming" examples always stay in the future.
let appointments = [
  buildAppointment('apt-1', 'svc-hair-spa', istDateTimeToDate(openDayFromToday(3), '11:30'), 'booked'),
  buildAppointment('apt-2', 'svc-gel-manicure', istDateTimeToDate(openDayFromToday(9), '16:00'), 'booked'),
  buildAppointment('apt-3', 'svc-classic-facial', istDateTimeToDate(openDayFromToday(-6), '14:00'), 'completed'),
  buildAppointment('apt-4', 'svc-haircut-styling', istDateTimeToDate(openDayFromToday(-20), '10:30'), 'cancelled'),
  buildAppointment('apt-5', 'svc-party-makeup', istDateTimeToDate(openDayFromToday(-35), '17:30'), 'completed'),
]

let nextId = 6

export function isSlotTaken(startAtIso) {
  return appointments.some(
    (appointment) => appointment.startAt === startAtIso && appointment.status !== 'cancelled',
  )
}

export async function fetchMyAppointments() {
  await wait(600)
  return appointments.map((appointment) => ({ ...appointment }))
}

export async function cancelMyAppointment(appointmentId) {
  await wait(700)
  const appointment = appointments.find((item) => item.id === appointmentId)

  if (!appointment || appointment.status !== 'booked' || new Date(appointment.startAt) <= new Date()) {
    throw new Error('This appointment can no longer be cancelled.')
  }

  appointment.status = 'cancelled'
  return { ...appointment }
}

export async function createBooking({ serviceId, startAt }) {
  await wait(800)

  if (isSlotTaken(startAt)) {
    throw new Error('Sorry, this slot was just booked. Please choose another time.')
  }

  const appointment = buildAppointment(`apt-${nextId}`, serviceId, new Date(startAt), 'booked')
  nextId += 1
  appointments = [...appointments, appointment]
  return { ...appointment }
}
