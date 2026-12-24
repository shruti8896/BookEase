import mongoose from 'mongoose'
import { Appointment, Service, Slot } from '../../models/index.js'
import { SLOT_HOLDING_STATUSES } from '../../constants.js'
import { istDayRangeUtc, todayDateKeyIST } from '../../utils/time.js'

// GET /api/admin/stats — numbers for the admin dashboard.
export async function getStats(req, res) {
  const today = todayDateKeyIST()
  const { start, end } = istDayRangeUtc(today)
  const todaySlotIds = await Slot.distinct('_id', { startAt: mongoose.trusted({ $gte: start, $lt: end }) })

  const [total, todayCount, booked, completed, cancelled, activeServices] = await Promise.all([
    Appointment.countDocuments(),
    // Today's visits = booked or completed appointments in today's slots (cancelled ones don't count).
    Appointment.countDocuments({
      slotId: mongoose.trusted({ $in: todaySlotIds }),
      status: mongoose.trusted({ $in: SLOT_HOLDING_STATUSES }),
    }),
    Appointment.countDocuments({ status: 'booked' }),
    Appointment.countDocuments({ status: 'completed' }),
    Appointment.countDocuments({ status: 'cancelled' }),
    Service.countDocuments({ isActive: true }),
  ])

  res.json({
    success: true,
    data: {
      stats: {
        date: today, // "today" in the salon's timezone (IST)
        totalAppointments: total,
        todayAppointments: todayCount,
        bookedAppointments: booked,
        completedAppointments: completed,
        cancelledAppointments: cancelled,
        activeServices,
      },
    },
  })
}
