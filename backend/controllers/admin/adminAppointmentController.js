import mongoose from 'mongoose'
import { Appointment, Slot } from '../../models/index.js'
import { istDayRangeUtc } from '../../utils/time.js'
import { changeAppointmentStatus, CUSTOMER_FIELDS } from '../../services/adminAppointmentService.js'

// What the admin sees for one appointment. Customer details are limited to what is needed
// to manage the visit (name, email, phone) — never password hashes or roles.
function toAdminAppointment(appointment, now = new Date()) {
  const slot = appointment.slotId // populated Slot (or null if it was removed by hand)
  const customer = appointment.customerId // populated User (or null)
  const isBooked = appointment.status === 'booked'

  return {
    id: String(appointment._id),
    status: appointment.status,
    serviceId: String(appointment.serviceId),
    serviceName: appointment.serviceName, // snapshot from booking time
    price: appointment.price, // snapshot from booking time
    slotId: slot ? String(slot._id) : null,
    startAt: slot ? slot.startAt.toISOString() : null,
    endAt: slot ? slot.endAt.toISOString() : null,
    customer: customer
      ? { id: String(customer._id), name: customer.name, email: customer.email, phone: customer.phone ?? null }
      : null,
    canComplete: isBooked && Boolean(slot) && slot.endAt <= now,
    canCancel: isBooked,
    createdAt: appointment.createdAt.toISOString(),
    cancelledAt: appointment.cancelledAt ? appointment.cancelledAt.toISOString() : null,
    cancelledBy: appointment.cancelledBy ?? null,
    completedAt: appointment.completedAt ? appointment.completedAt.toISOString() : null,
  }
}

// GET /api/admin/appointments?status=&date=&page=&limit=
// With a date: that day's appointments in time order. Without: newest bookings first.
export async function listAppointments(req, res) {
  const { status, date, page, limit } = req.validated.query
  const filter = {}
  if (status) filter.status = status
  if (date) {
    const { start, end } = istDayRangeUtc(date)
    const slotIds = await Slot.distinct('_id', { startAt: mongoose.trusted({ $gte: start, $lt: end }) })
    filter.slotId = mongoose.trusted({ $in: slotIds })
  }

  const total = await Appointment.countDocuments(filter)
  let query = Appointment.find(filter)
    .populate('slotId', 'startAt endAt')
    .populate('customerId', CUSTOMER_FIELDS)
    .lean()

  let appointments
  if (date) {
    // One day has at most 48 slots, so sorting by time here is cheap.
    const dayList = await query
    dayList.sort((a, b) => (a.slotId?.startAt ?? 0) - (b.slotId?.startAt ?? 0))
    appointments = dayList.slice((page - 1) * limit, page * limit)
  } else {
    query = query.sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit)
    appointments = await query
  }

  res.json({
    success: true,
    data: {
      appointments: appointments.map((appointment) => toAdminAppointment(appointment)),
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  })
}

// PATCH /api/admin/appointments/:id/status   body: { status: "completed" | "cancelled" }
export async function updateAppointmentStatus(req, res) {
  const appointment = await changeAppointmentStatus({
    appointmentId: req.validated.params.id,
    newStatus: req.validated.body.status,
  })
  res.json({ success: true, data: { appointment: toAdminAppointment(appointment) } })
}
