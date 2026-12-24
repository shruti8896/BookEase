import mongoose from 'mongoose'
import { Appointment, Slot } from '../models/index.js'
import { SLOT_HOLDING_STATUSES } from '../constants.js'
import { istDayRangeUtc } from '../utils/time.js'

// Returns the slots on an IST date that a customer can still book:
//   active  +  starting in the future  +  not held by a booked/completed appointment.
// Booking (services/bookingService.js) applies the same rules again inside a transaction,
// so a slot shown here may still be taken a moment later — booking then returns 409.
export async function findAvailableSlots(dateKey, now = new Date()) {
  const day = istDayRangeUtc(dateKey)
  const from = now > day.start ? now : day.start // today: hide slots that already started

  if (from >= day.end) return [] // the whole day is in the past

  // Operators we write ourselves are wrapped in mongoose.trusted() (see config/db.js).
  const slots = await Slot.find({
    isActive: true,
    startAt: mongoose.trusted({ $gt: from, $lt: day.end }),
  })
    .sort({ startAt: 1 })
    .select('startAt endAt')
    .lean()

  if (slots.length === 0) return []

  const takenSlotIds = await Appointment.distinct('slotId', {
    slotId: mongoose.trusted({ $in: slots.map((slot) => slot._id) }),
    status: mongoose.trusted({ $in: SLOT_HOLDING_STATUSES }),
  })
  const taken = new Set(takenSlotIds.map((id) => id.toString()))

  return slots.filter((slot) => !taken.has(slot._id.toString()))
}
