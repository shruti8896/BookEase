import mongoose from 'mongoose'
import { Appointment, Slot } from '../../models/index.js'
import { SLOT_HOLDING_STATUSES } from '../../constants.js'
import { istDayRangeUtc } from '../../utils/time.js'
import { createSlots, setSlotActive } from '../../services/slotService.js'

function toAdminSlot(slot, booking = null, now = new Date()) {
  return {
    id: String(slot._id),
    startAt: slot.startAt.toISOString(),
    endAt: slot.endAt.toISOString(),
    isActive: slot.isActive,
    isPast: slot.startAt <= now,
    // The booked/completed appointment holding this slot, if any (minimal details).
    booking: booking
      ? {
          appointmentId: String(booking._id),
          status: booking.status,
          serviceName: booking.serviceName,
          customerName: booking.customerId?.name ?? null,
        }
      : null,
  }
}

// GET /api/admin/slots?date=YYYY-MM-DD — every slot that day (on or off), with its booking.
export async function listSlots(req, res) {
  const { date } = req.validated.query
  const { start, end } = istDayRangeUtc(date)
  const slots = await Slot.find({ startAt: mongoose.trusted({ $gte: start, $lt: end }) })
    .sort({ startAt: 1 })
    .lean()

  const bookings = await Appointment.find({
    slotId: mongoose.trusted({ $in: slots.map((slot) => slot._id) }),
    status: mongoose.trusted({ $in: SLOT_HOLDING_STATUSES }),
  })
    .populate('customerId', 'name')
    .lean()
  const bookingBySlot = new Map(bookings.map((booking) => [String(booking.slotId), booking]))

  res.json({
    success: true,
    data: { date, slots: slots.map((slot) => toAdminSlot(slot, bookingBySlot.get(String(slot._id)))) },
  })
}

// POST /api/admin/slots   body: { date, startTime, endTime? }
export async function addSlots(req, res) {
  const { date, startTime, endTime } = req.validated.body
  const { created, skipped } = await createSlots({ dateKey: date, startTime, endTime })
  res.status(201).json({
    success: true,
    data: {
      slots: created.map((slot) => toAdminSlot(slot)),
      createdCount: created.length,
      skippedCount: skipped, // already existed at exactly that time
    },
  })
}

// PATCH /api/admin/slots/:id   body: { isActive }
export async function updateSlot(req, res) {
  const slot = await setSlotActive(req.validated.params.id, req.validated.body.isActive)
  res.json({ success: true, data: { slot: toAdminSlot(slot) } })
}
