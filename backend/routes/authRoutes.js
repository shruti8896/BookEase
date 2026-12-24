import { Router } from 'express'
import { register, login, logout, getCurrentUser } from '../controllers/authController.js'
import { validate } from '../middleware/validate.js'
import { requireAuth } from '../middleware/auth.js'
import { loginLimiter, registerLimiter } from '../middleware/rateLimiter.js'
import { registerBodySchema, loginBodySchema } from '../schemas/authSchemas.js'

const router = Router()

// Auth responses contain personal data — browsers and proxies must not cache them.
router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})

router.post('/register', registerLimiter, validate({ body: registerBodySchema }), register)
router.post('/login', loginLimiter, validate({ body: loginBodySchema }), login)
router.post('/logout', logout)
router.get('/me', requireAuth, getCurrentUser)

export default router
