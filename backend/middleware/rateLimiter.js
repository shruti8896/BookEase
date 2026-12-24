import { rateLimit } from 'express-rate-limit'

// General limit for all /api requests from one IP address.
// Stricter limits (login, AI) will be added in later phases.
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 300, // requests per IP per window
  standardHeaders: 'draft-8', // send RateLimit headers so clients know the limits
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.', errors: [] },
})
