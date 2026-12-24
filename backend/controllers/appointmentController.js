import { Appointment } from '../models/index.js'
import { ApiError } from '../utils/ApiError.js'
import { bookAppointment, cancelAppointment } from '../services/bookingService.js'

// The fields sent to the browser. `slot` is the populated Slot (startAt / endAt).
// (slot can be null only if a slot document was removed by hand; history still loads.)
function toPublicAppointment(appointment, slot, now = new Date()) {
  return {
    id: String(appointment._id),
    serviceId: String(appointment.serviceId),
    serviceName: appointment.serviceName,
    price: appointment.price,
    status: appointment.status,
    slotId: slot ? String(slot._id) : null,
    startAt: slot ? slot.startAt.toISOString() : null,
    endAt: slot ? slot.endAt.toISOString() : null,
    canCancel: Boolean(slot) && appointment.status === 'booked' && slot.startAt > now,
    createdAt: appointment.createdAt.toISOString(),
    cancelledAt: appointment.cancelledAt ? appointment.cancelledAt.toISOString() : null,
  }
}

// POST /api/appointments   body: { serviceId, slotId }
export async function createAppointment(req, res) {
  const { serviceId, slotId } = req.validated.body
  const { appointment, slot } = await bookAppointment({
    customerId: req.user.id, // always the logged-in customer
    serviceId,
    slotId,
  })
  res.status(201).json({ success: true, data: { appointment: toPublicAppointment(appointment, slot) } })
}

// GET /api/appointments/my — only the caller's appointments, latest appointment time first.
export async function getMyAppointments(req, res) {
  const appointments = await Appointment.find({ customerId: req.user.id })
    .populate('slotId', 'startAt endAt')
    .lean()

  const list = appointments
    .map((appointment) => toPublicAppointment(appointment, appointment.slotId))
    .sort((a, b) => (b.startAt ?? '').localeCompare(a.startAt ?? '')) // ISO strings sort like dates

  res.json({ success: true, data: { appointments: list } })
}

// GET /api/appointments/:id — someone else's appointment returns 404 (we don't reveal it exists).
export async function getMyAppointmentById(req, res) {
  const appointment = await Appointment.findOne({ _id: req.validated.params.id, customerId: req.user.id })
    .populate('slotId', 'startAt endAt')
    .lean()
  if (!appointment) {
    throw new ApiError(404, 'Appointment not found')
  }
  res.json({ success: true, data: { appointment: toPublicAppointment(appointment, appointment.slotId) } })
}

// PATCH /api/appointments/:id/cancel
export async function cancelMyAppointment(req, res) {
  const appointment = await cancelAppointment({
    customerId: req.user.id,
    appointmentId: req.validated.params.id,
  })
  res.json({ success: true, data: { appointment: toPublicAppointment(appointment, appointment.slotId) } })
}
