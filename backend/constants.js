// Fixed business values used across the backend.

export const SALON_TIMEZONE = 'Asia/Kolkata' // IST, UTC+05:30, no daylight saving
export const SALON_UTC_OFFSET = '+05:30'

// Every service uses one fixed 30-minute appointment slot (MVP rule).
export const SLOT_MINUTES = 30

// Salon hours used when generating slots (IST, 24-hour "HH:mm").
// The last slot starts at 17:30 and ends at 18:00.
export const OPENING_TIME = '10:00'
export const CLOSING_TIME = '18:00'

export const USER_ROLES = ['customer', 'admin']

// --- Authentication ---
export const AUTH_COOKIE_NAME = 'be_token'
export const JWT_EXPIRES_IN = '7d' // how long a login lasts
export const AUTH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000 // keep in step with JWT_EXPIRES_IN
export const BCRYPT_SALT_ROUNDS = 10
export const PASSWORD_MIN_LENGTH = 8
// bcrypt only uses the first 72 BYTES of a password; anything longer would be silently ignored.
export const PASSWORD_MAX_BYTES = 72

export const APPOINTMENT_STATUSES = ['booked', 'completed', 'cancelled']

// Allowed status changes. "completed" and "cancelled" are final and never change again.
export const ALLOWED_STATUS_CHANGES = {
  booked: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

// Appointments with these statuses "hold" their slot. Cancelled ones free it again.
export const SLOT_HOLDING_STATUSES = ['booked', 'completed']
