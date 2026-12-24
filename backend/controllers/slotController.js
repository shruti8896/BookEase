import { SALON_TIMEZONE } from '../constants.js'
import { findAvailableSlots } from '../services/slotAvailability.js'

// GET /api/slots?date=YYYY-MM-DD — free slots for one salon (IST) date.
// Times are returned as UTC ISO strings; the frontend shows them in IST.
export async function getAvailableSlots(req, res) {
  const { date } = req.validated.query
  const slots = await findAvailableSlots(date)

  res.json({
    success: true,
    data: {
      date,
      timezone: SALON_TIMEZONE,
      slots: slots.map((slot) => ({
        id: slot._id.toString(),
        startAt: slot.startAt.toISOString(),
        endAt: slot.endAt.toISOString(),
      })),
    },
  })
}
