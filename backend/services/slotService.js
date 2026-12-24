// Slot management rules shared with booking (see services/bookingService.js).
// The admin API that calls this is added in the admin slot phase.

import mongoose from 'mongoose'
import { Appointment } from '../models/index.js'
import { SLOT_HOLDING_STATUSES } from '../constants.js'
import { ApiError } from '../utils/ApiError.js'
import { lockSlot, runInTransaction } from './bookingService.js'

// Switches a slot on or off. A slot that is booked (or completed) cannot be switched off.
// It runs in a transaction and locks the slot exactly like a booking does, so a booking and a
// "switch off" for the same slot can never both succeed at the same moment.
export function setSlotActive(slotId, isActive) {
  return runInTransaction(async (session) => {
    const slot = await lockSlot(slotId, {}, session)
    if (!slot) {
      throw new ApiError(404, 'Slot not found')
    }

    if (!isActive) {
      const hasBooking = await Appointment.exists({
        slotId: slot._id,
        status: mongoose.trusted({ $in: SLOT_HOLDING_STATUSES }),
      }).session(session)
      if (hasBooking) {
        throw new ApiError(409, 'This slot has a booking. Cancel the appointment first.')
      }
    }

    slot.isActive = isActive
    await slot.save({ session })
    return slot
  })
}
