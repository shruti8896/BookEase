import { Router } from 'express'
import authRoutes from './authRoutes.js'
import serviceRoutes from './serviceRoutes.js'
import slotRoutes from './slotRoutes.js'
import appointmentRoutes from './appointmentRoutes.js'
import adminRoutes from './adminRoutes.js'
import aiRoutes from './aiRoutes.js'

// All API routes are mounted here under /api (see app.js).
// (/api/health is mounted in app.js, before the rate limiter.)
const router = Router()

router.use('/auth', authRoutes)
router.use('/services', serviceRoutes)
router.use('/slots', slotRoutes)
router.use('/appointments', appointmentRoutes)
router.use('/admin', adminRoutes)
router.use('/ai', aiRoutes)

export default router
