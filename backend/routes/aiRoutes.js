import { Router } from 'express'
import { recommendServicesHandler } from '../controllers/aiController.js'
import { requireAuth, requireCustomer } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { aiGlobalLimiter, aiUserLimiter } from '../middleware/rateLimiter.js'
import { recommendServicesBodySchema } from '../schemas/aiSchemas.js'

const router = Router()

// Logged-in customers only (admins get 403). Invalid requests are rejected before they count
// towards the AI limits; then each customer has a personal limit and all customers share one.
router.post(
  '/recommend-services',
  requireAuth,
  requireCustomer,
  validate({ body: recommendServicesBodySchema }),
  aiUserLimiter,
  aiGlobalLimiter,
  recommendServicesHandler,
)

export default router
