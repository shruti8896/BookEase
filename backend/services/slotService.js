// Slot management rules (admin), coordinated with booking (see services/bookingService.js).

import mongoose from 'mongoose'
import { Appointment, Slot } from '../models/index.js'
import { SLOT_HOLDING_STATUSES, SLOT_MINUTES } from '../constants.js'
import { ApiError } from '../utils/ApiError.js'
import { addMinutes, istToUtc, minutesToTime, timeToMinutes } from '../utils/time.js'
import { lockSlot, runInTransaction } from './bookingService.js'

const SLOT_MS = SLOT_MINUTES * 60 * 1000
const DUPLICATE_KEY_ERROR = 11000

// Switches a slot on or off. A slot that is booked (or completed) cannot be switched off —
// the booking must be cancelled first. Past slots cannot be changed.
// It runs in a transaction and locks the slot exactly like a booking does, so a booking and a
// "switch off" for the same slot can never both succeed at the same moment.
export function setSlotActive(slotId, isActive, now = new Date()) {
  return runInTransaction(async (session) => {
    const slot = await lockSlot(slotId, {}, session)
    if (!slot) {
      throw new ApiError(404, 'Slot not found')
    }
    if (slot.startAt <= now) {
      throw new ApiError(409, 'Past slots cannot be changed')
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

// The UTC start times for "date + startTime … endTime" (IST), one every 30 minutes.
// Without endTime it is a single slot.
function startTimesFor(dateKey, startTime, endTime) {
  const first = timeToMinutes(startTime)
  const last = endTime ? timeToMinutes(endTime) - SLOT_MINUTES : first
  const startTimes = []
  for (let minutes = first; minutes <= last; minutes += SLOT_MINUTES) {
    startTimes.push(istToUtc(dateKey, minutesToTime(minutes)))
  }
  return startTimes
}

// Creates 30-minute slots aligned to :00 / :30 (IST).
// - Slots that already exist at exactly that time are skipped (no duplicates).
// - Any existing slot that would OVERLAP a new one (e.g. an old 10:15 slot) stops the request.
// - Only future slots can be created.
// Returns { created: [slots], skipped: number }.
export async function createSlots({ dateKey, startTime, endTime, now = new Date() }) {
  const startTimes = startTimesFor(dateKey, startTime, endTime)
  if (startTimes[0] <= now) {
    throw new ApiError(422, 'Slots can only be created in the future', [
      { field: 'startTime', message: 'Choose a time that has not started yet' },
    ])
  }

  // Every existing slot that could touch the new range (a slot overlaps when the start
  // times are less than 30 minutes apart, because every slot is exactly 30 minutes long).
  const rangeStart = new Date(startTimes[0].getTime() - SLOT_MS)
  const rangeEnd = addMinutes(startTimes.at(-1), SLOT_MINUTES)
  const nearby = await Slot.find({
    startAt: mongoose.trusted({ $gt: rangeStart, $lt: rangeEnd }),
  })
    .select('startAt')
    .lean()

  const existingTimes = new Set(nearby.map((slot) => slot.startAt.getTime()))
  const overlapping = nearby.find((slot) =>
    startTimes.some((start) => {
      const gap = Math.abs(slot.startAt.getTime() - start.getTime())
      return gap > 0 && gap < SLOT_MS
    }),
  )
  if (overlapping) {
    throw new ApiError(409, `An existing slot at ${overlapping.startAt.toISOString()} overlaps this time range`)
  }

  const toCreate = startTimes
    .filter((start) => !existingTimes.has(start.getTime()))
    .map((start) => ({ startAt: start, endAt: addMinutes(start, SLOT_MINUTES), isActive: true }))

  if (toCreate.length === 0) {
    throw new ApiError(409, 'These slots already exist')
  }

  // The unique index on startAt is the final guard if two admins create the same slot at once.
  try {
    const created = await Slot.insertMany(toCreate, { ordered: false })
    return { created, skipped: startTimes.length - created.length }
  } catch (error) {
    if (error.code === DUPLICATE_KEY_ERROR || error.writeErrors) {
      const created = error.insertedDocs ?? []
      if (created.length === 0) throw new ApiError(409, 'These slots already exist')
      return { created, skipped: startTimes.length - created.length }
    }
    throw error
  }
}
