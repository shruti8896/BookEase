// Date helpers for the salon timezone (Asia/Kolkata, UTC+05:30, no daylight saving).
// A "date key" is an IST calendar date written as "YYYY-MM-DD".

export const SALON_TIMEZONE = 'Asia/Kolkata'
export const BOOKING_WINDOW_DAYS = 30
export const SLOT_MINUTES = 30 // every appointment is one fixed 30-minute slot

// Today's date in IST, e.g. "2026-12-24". ("en-CA" formats dates as YYYY-MM-DD.)
export function todayDateKeyIST() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SALON_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

// addDaysToDateKey("2026-12-30", 3) → "2027-01-02"
export function addDaysToDateKey(dateKey, days) {
  const date = new Date(`${dateKey}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

// IST date + "HH:mm" → real moment in time (a JavaScript Date, stored internally as UTC).
export function istDateTimeToDate(dateKey, time) {
  return new Date(`${dateKey}T${time}:00+05:30`)
}

// 0 = Sunday … 6 = Saturday, for an IST date key.
export function dayOfWeek(dateKey) {
  return new Date(`${dateKey}T00:00:00Z`).getUTCDay()
}
