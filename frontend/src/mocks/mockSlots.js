// TEMPORARY (mock data): simulates GET /api/slots/available until the backend exists (Phase 8).

import { SLOT_MINUTES } from '../data/services.js'
import { dayOfWeek, istDateTimeToDate } from '../utils/dates.js'
import { isSlotTaken } from './mockAppointments.js'
import { wait } from './wait.js'

const OPENING_TIME = '10:00'
const CLOSING_TIME = '19:00'

// "10:00" → 600 minutes after midnight, and back again.
function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}
function toTime(totalMinutes) {
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0')
  const minutes = String(totalMinutes % 60).padStart(2, '0')
  return `${hours}:${minutes}`
}

// Pretend some slots were already booked by other customers (same result for the same date).
function isBookedByOtherCustomer(dateKey, slotIndex) {
  const dayNumber = Number(dateKey.slice(-2))
  return (dayNumber + slotIndex) % 5 === 0
}

// Returns the free 30-minute slots for an IST date, e.g. [{ startAt: "2026-12-24T04:30:00.000Z" }].
export async function fetchAvailableSlots(dateKey) {
  await wait(500)

  if (dayOfWeek(dateKey) === 0) return [] // closed on Sundays

  const now = new Date()
  const slots = []
  let slotIndex = 0

  for (
    let minutes = toMinutes(OPENING_TIME);
    minutes + SLOT_MINUTES <= toMinutes(CLOSING_TIME);
    minutes += SLOT_MINUTES
  ) {
    const startAt = istDateTimeToDate(dateKey, toTime(minutes))
    const startAtIso = startAt.toISOString()
    const isFree =
      startAt > now && !isSlotTaken(startAtIso) && !isBookedByOtherCustomer(dateKey, slotIndex)

    if (isFree) slots.push({ startAt: startAtIso })
    slotIndex += 1
  }

  return slots
}
