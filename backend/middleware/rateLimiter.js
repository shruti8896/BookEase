import { rateLimit } from 'express-rate-limit'

const FIFTEEN_MINUTES = 15 * 60 * 1000
const ONE_HOUR = 60 * 60 * 1000

// Builds a limiter that replies in our standard JSON error shape.
function createLimiter({ windowMs, limit, message, skipSuccessfulRequests = false }) {
  return rateLimit({
    windowMs,
    limit, // requests per IP per window
    skipSuccessfulRequests,
    standardHeaders: 'draft-8', // send RateLimit headers so clients know the limits
    legacyHeaders: false,
    message: { success: false, message, errors: [] },
  })
}

// General limit for all /api requests from one IP address.
export const apiLimiter = createLimiter({
  windowMs: FIFTEEN_MINUTES,
  limit: 300,
  message: 'Too many requests. Please try again later.',
})

// Login: 10 FAILED attempts per 15 minutes per IP (successful logins are not counted).
// Slows down password guessing.
export const loginLimiter = createLimiter({
  windowMs: FIFTEEN_MINUTES,
  limit: 10,
  skipSuccessfulRequests: true,
  message: 'Too many login attempts. Please wait 15 minutes and try again.',
})

// Registration: 10 attempts per hour per IP. Stops mass account creation.
export const registerLimiter = createLimiter({
  windowMs: ONE_HOUR,
  limit: 10,
  message: 'Too many sign-up attempts. Please try again later.',
})
