// Admin status changes for appointments: "completed" or "cancelled".
//   booked → completed   only after the appointment has ENDED
//   booked → cancelled   any time (e.g. the customer phoned to cancel, or did not come)
//   completed / cancelled are final.

import { Appointment } from '../models/index.js'
import { ApiError } from '../utils/ApiError.js'
import { statusChangeProblem } from './bookingService.js'

const CUSTOMER_FIELDS = 'name email phone' // only what the admin needs to manage the visit

export async function changeAppointmentStatus({ appointmentId, newStatus, now = new Date() }) {
  const appointment = await Appointment.findById(appointmentId).populate('slotId', 'startAt endAt').lean()
  if (!appointment) {
    throw new ApiError(404, 'Appointment not found')
  }

  const problem = statusChangeProblem(appointment.status, newStatus)
  if (problem) {
    throw new ApiError(409, problem)
  }
  if (newStatus === 'completed' && !(appointment.slotId?.endAt <= now)) {
    throw new ApiError(409, 'An appointment can only be completed after it has ended')
  }

  const changes =
    newStatus === 'completed'
      ? { status: 'completed', completedAt: now }
      : { status: 'cancelled', cancelledAt: now, cancelledBy: 'admin' }

  // Only changes the document if it is STILL "booked" (the customer may have just cancelled).
  const updated = await Appointment.findOneAndUpdate(
    { _id: appointmentId, status: 'booked' },
    { $set: changes },
    { returnDocument: 'after' },
  )
    .populate('slotId', 'startAt endAt')
    .populate('customerId', CUSTOMER_FIELDS)
    .lean()
  if (!updated) {
    throw new ApiError(409, 'This appointment was just changed. Please refresh and try again.')
  }
  return updated
}

export { CUSTOMER_FIELDS }
