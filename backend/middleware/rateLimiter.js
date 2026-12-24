import { rateLimit } from 'express-rate-limit'

const FIFTEEN_MINUTES = 15 * 60 * 1000
const ONE_HOUR = 60 * 60 * 1000

// Builds a limiter that replies in our standard JSON error shape.
function createLimiter({ windowMs, limit, message, skipSuccessfulRequests = false, keyGenerator }) {
  return rateLimit({
    windowMs,
    limit, // requests per key (by default: per IP address) per window
    skipSuccessfulRequests,
    ...(keyGenerator && { keyGenerator }),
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

// ----- AI Beauty Advisor (every request may cost money) -----
export const AI_REQUESTS_PER_USER_PER_HOUR = 10
export const AI_REQUESTS_TOTAL_PER_HOUR = 100

// Per customer account (not per IP), so one person can't use up everyone's quota.
// Runs after requireAuth, so req.user is always set.
export const aiUserLimiter = createLimiter({
  windowMs: ONE_HOUR,
  limit: AI_REQUESTS_PER_USER_PER_HOUR,
  keyGenerator: (req) => `ai-user:${req.user.id}`,
  message: `You can ask the AI Advisor ${AI_REQUESTS_PER_USER_PER_HOUR} times per hour. Please try again later.`,
})

// One shared counter for ALL customers: a hard cap on hourly OpenAI usage.
export const aiGlobalLimiter = createLimiter({
  windowMs: ONE_HOUR,
  limit: AI_REQUESTS_TOTAL_PER_HOUR,
  keyGenerator: () => 'ai-all-users',
  message: 'The AI Advisor is very busy right now. Please try again in a little while.',
})
