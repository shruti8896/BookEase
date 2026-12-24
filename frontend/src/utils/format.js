import { SALON_TIMEZONE } from './dates.js'

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: SALON_TIMEZONE,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

// "en-US" gives "10:30 AM" (STYLE.md §9); the timezone is still IST.
const timeFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: SALON_TIMEZONE,
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

// formatINR(1500) → "₹1,500"
export function formatINR(amount) {
  return inrFormatter.format(amount)
}

// formatDuration(30) → "30 min"
export function formatDuration(minutes) {
  return `${minutes} min`
}

// "2026-12-24T04:30:00.000Z" → "Thu, 24 Dec 2026" (shown in IST)
export function formatDateIST(value) {
  return dateFormatter.format(new Date(value))
}

// "2026-12-24T04:30:00.000Z" → "10:00 AM" (shown in IST)
export function formatTimeIST(value) {
  return timeFormatter.format(new Date(value))
}

// "2026-12-24" (an IST date key) → "Thu, 24 Dec 2026"
export function formatDateKey(dateKey) {
  return formatDateIST(`${dateKey}T00:00:00+05:30`)
}
