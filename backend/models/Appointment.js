import mongoose from 'mongoose'
import { APPOINTMENT_STATUSES, SLOT_HOLDING_STATUSES } from '../constants.js'

const { ObjectId } = mongoose.Schema.Types

const appointmentSchema = new mongoose.Schema(
  {
    customerId: { type: ObjectId, ref: 'User', required: true },
    serviceId: { type: ObjectId, ref: 'Service', required: true },
    slotId: { type: ObjectId, ref: 'Slot', required: true },

    // Snapshots copied at booking time, so later price/name changes never alter history.
    serviceName: { type: String, required: true, trim: true },
    price: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isInteger, message: 'Price must be a whole number of rupees' },
    },

    status: { type: String, enum: APPOINTMENT_STATUSES, default: 'booked' },
    cancelledAt: { type: Date }, // set when the appointment is cancelled (UTC)
    cancelledBy: { type: String, enum: ['customer', 'admin'] },
    completedAt: { type: Date }, // set when the admin marks it completed (UTC)
  },
  { timestamps: true },
)

// DOUBLE-BOOKING GUARD (most important index in the project).
// Only ONE appointment per slot may be "booked" or "completed". Cancelled appointments are
// left out of the index, so a cancelled slot can be booked again. MongoDB itself rejects a
// second active booking (duplicate key error 11000), even if two requests arrive together.
appointmentSchema.index(
  { slotId: 1 },
  {
    name: 'unique_active_booking_per_slot',
    unique: true,
    partialFilterExpression: { status: { $in: SLOT_HOLDING_STATUSES } },
  },
)

// "My appointments" and admin filters.
appointmentSchema.index({ customerId: 1, createdAt: -1 })
appointmentSchema.index({ status: 1, createdAt: -1 })

export const Appointment = mongoose.model('Appointment', appointmentSchema)
