import mongoose from 'mongoose'
import { SLOT_MINUTES } from '../constants.js'

// One bookable 30-minute window. There is only one chair, so one slot = one appointment.
const slotSchema = new mongoose.Schema(
  {
    startAt: { type: Date, required: true, unique: true }, // UTC; unique → no duplicate slots
    endAt: {
      type: Date,
      required: true,
      validate: {
        validator(endAt) {
          return endAt.getTime() - this.startAt.getTime() === SLOT_MINUTES * 60 * 1000
        },
        message: `endAt must be exactly ${SLOT_MINUTES} minutes after startAt`,
      },
    },
    // Admin can switch a slot off (e.g. lunch break) without deleting it.
    isActive: { type: Boolean, default: true },

    // Increased by every booking and every slot change, always inside a transaction.
    // Because both write to this same document, MongoDB lets only one of two simultaneous
    // operations on a slot go through at a time (the other is retried). See services/bookingService.js.
    lockVersion: { type: Number, default: 0 },
  },
  { timestamps: true },
)

// "Active slots for a day, in time order" is the most common slot query.
slotSchema.index({ isActive: 1, startAt: 1 })

export const Slot = mongoose.model('Slot', slotSchema)
