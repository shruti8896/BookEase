import { request } from './client.js'

// Backend: GET /api/slots?date=YYYY-MM-DD (public) — free 30-minute slots on an IST date.
// A slot: { id, startAt, endAt } (UTC ISO strings).

export async function fetchAvailableSlots(dateKey) {
  const data = await request({ method: 'get', url: '/slots', params: { date: dateKey } })
  return data.slots
}
