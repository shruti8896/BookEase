// Booking rules: creating and cancelling appointments.
//
// HOW DOUBLE BOOKING IS PREVENTED (two layers):
// 1. The unique partial index "unique_active_booking_per_slot" (models/Appointment.js).
//    MongoDB itself refuses a second booked/completed appointment for the same slot, even when
//    two requests arrive at the same millisecond. That error (code 11000) becomes HTTP 409.
// 2. A transaction that also writes to the slot (lockVersion + 1). Anything else that changes a
//    slot (e.g. the admin switching it off) does the same, so MongoDB runs those changes one
//    after another for that slot. This stops "slot switched off" and "slot booked" from both
//    succeeding at the same moment.
// (Transactions need a replica set. MongoDB Atlas always is one, including the free tier.)

import mongoose from 'mongoose'
import { Appointment, Service, Slot } from '../models/index.js'
import { ALLOWED_STATUS_CHANGES, SLOT_MINUTES } from '../constants.js'
import { ApiError } from '../utils/ApiError.js'

const SLOT_LENGTH_MS = SLOT_MINUTES * 60 * 1000
const DUPLICATE_KEY_ERROR = 11000

const SLOT_TAKEN_MESSAGE = 'Sorry, this time slot has just been booked. Please choose another time.'

// Runs `work(session)` inside a transaction. MongoDB retries it automatically if two
// transactions touched the same slot at once (a "write conflict").
export async function runInTransaction(work) {
  const session = await mongoose.startSession()
  try {
    let result
    await session.withTransaction(async () => {
      result = await work(session)
    })
    return result
  } finally {
    await session.endSession()
  }
}

// Claims the slot for a change inside a transaction: bumps lockVersion on the slot, but only if
// it matches `conditions`. Returns the slot, or null if it does not match.
export function lockSlot(slotId, conditions, session) {
  return Slot.findOneAndUpdate(
    { _id: slotId, ...conditions },
    { $inc: { lockVersion: 1 } },
    { session, returnDocument: 'after' },
  )
}

// Creates a booking for the logged-in customer.
// Only serviceId and slotId come from the request; everything else comes from the database.
export async function bookAppointment({ customerId, serviceId, slotId, now = new Date() }) {
  const service = await Service.findOne({ _id: serviceId, isActive: true }).lean()
  if (!service) {
    throw new ApiError(422, 'This service is not available for booking', [
      { field: 'serviceId', message: 'Choose an active service' },
    ])
  }
  if (service.durationMinutes !== SLOT_MINUTES) {
    throw new ApiError(422, `Only ${SLOT_MINUTES}-minute services can be booked`)
  }

  try {
    return await runInTransaction(async (session) => {
      // The slot must exist, be switched on and start in the future.
      const slot = await lockSlot(
        slotId,
        { isActive: true, startAt: mongoose.trusted({ $gt: now }) },
        session,
      )
      if (!slot) {
        throw new ApiError(422, 'This time slot is not available for booking', [
          { field: 'slotId', message: 'Choose an available future time slot' },
        ])
      }
      if (slot.endAt.getTime() - slot.startAt.getTime() !== SLOT_LENGTH_MS) {
        throw new ApiError(422, `This time slot is not a ${SLOT_MINUTES}-minute slot`)
      }

      const [appointment] = await Appointment.create(
        [
          {
            customerId, // from the login cookie, never from the request body
            serviceId: service._id,
            slotId: slot._id,
            serviceName: service.name, // snapshot from the database
            price: service.price, // snapshot from the database
            status: 'booked',
          },
        ],
        { session },
      )
      return { appointment, slot }
    })
  } catch (error) {
    // Someone else holds this slot (the unique partial index said no).
    if (error.code === DUPLICATE_KEY_ERROR) {
      throw new ApiError(409, SLOT_TAKEN_MESSAGE, [{ field: 'slotId', message: SLOT_TAKEN_MESSAGE }])
    }
    throw error
  }
}

// Explains why an appointment with this status cannot become `newStatus`, or returns null.
// Used by customer cancellation and by the admin status change.
export function statusChangeProblem(currentStatus, newStatus) {
  if (ALLOWED_STATUS_CHANGES[currentStatus]?.includes(newStatus)) return null
  if (currentStatus === 'completed') {
    return newStatus === 'completed'
      ? 'This appointment is already completed'
      : 'Completed appointments cannot be cancelled'
  }
  if (currentStatus === 'cancelled') {
    return newStatus === 'cancelled'
      ? 'This appointment is already cancelled'
      : 'Cancelled appointments cannot be completed'
  }
  return `An appointment cannot change from "${currentStatus}" to "${newStatus}"`
}

// Cancels one of the customer's own FUTURE "booked" appointments. This frees the slot:
// the partial index ignores cancelled appointments, so the slot can be booked again at once.
export async function cancelAppointment({ customerId, appointmentId, now = new Date() }) {
  // customerId in the filter: other customers' appointments look like "not found" (404).
  const appointment = await Appointment.findOne({ _id: appointmentId, customerId })
    .populate('slotId', 'startAt endAt')
    .lean()
  if (!appointment) {
    throw new ApiError(404, 'Appointment not found')
  }

  const problem = statusChangeProblem(appointment.status, 'cancelled')
  if (problem) {
    throw new ApiError(409, problem)
  }
  if (!appointment.slotId || appointment.slotId.startAt <= now) {
    throw new ApiError(409, 'Past appointments cannot be cancelled')
  }

  // Only changes the document if it is STILL "booked" — if it was completed or cancelled a
  // moment ago by another request, nothing is changed.
  const cancelled = await Appointment.findOneAndUpdate(
    { _id: appointmentId, customerId, status: 'booked' },
    { $set: { status: 'cancelled', cancelledAt: now, cancelledBy: 'customer' } },
    { returnDocument: 'after' },
  )
    .populate('slotId', 'startAt endAt')
    .lean()
  if (!cancelled) {
    throw new ApiError(409, 'This appointment was just changed. Please refresh and try again.')
  }
  return cancelled
}
