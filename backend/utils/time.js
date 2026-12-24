// Time helpers for the salon timezone (Asia/Kolkata).
//
// A "date key" is an IST calendar date written as "YYYY-MM-DD".
// The database always stores real moments in time as UTC Date objects.
// IST has a fixed +05:30 offset (no daylight saving), so conversion is simple.
//
// Never use new Date().getHours() / setHours() for salon times: the server
// (e.g. on Render) runs in UTC, not IST.

import { SALON_TIMEZONE, SALON_UTC_OFFSET } from '../constants.js'

const MINUTE_MS = 60 * 1000

// "2026-12-24" + "10:00" (IST) → Date for 2026-12-24T04:30:00.000Z
export function istToUtc(dateKey, time) {
  return new Date(`${dateKey}T${time}:00${SALON_UTC_OFFSET}`)
}

// Date → IST calendar date, e.g. "2026-12-24". ("en-CA" formats as YYYY-MM-DD.)
export function utcToDateKeyIST(date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SALON_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

// Today's date in the salon, e.g. "2026-12-24".
export function todayDateKeyIST(now = new Date()) {
  return utcToDateKeyIST(now)
}

// addDaysToDateKey("2026-12-30", 3) → "2027-01-02"
export function addDaysToDateKey(dateKey, days) {
  const date = new Date(`${dateKey}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

// Start (inclusive) and end (exclusive) of an IST day, as UTC Dates.
// "2026-12-24" → { start: 2026-12-23T18:30:00Z, end: 2026-12-24T18:30:00Z }
export function istDayRangeUtc(dateKey) {
  return {
    start: istToUtc(dateKey, '00:00'),
    end: istToUtc(addDaysToDateKey(dateKey, 1), '00:00'),
  }
}

// True for a real calendar date in "YYYY-MM-DD" format (rejects "2026-02-30").
export function isValidDateKey(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * MINUTE_MS)
}

// "10:00" → 600 (minutes after midnight) and back again.
export function timeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function minutesToTime(totalMinutes) {
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0')
  const minutes = String(totalMinutes % 60).padStart(2, '0')
  return `${hours}:${minutes}`
}
