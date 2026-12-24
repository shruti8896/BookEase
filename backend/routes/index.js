import { Router } from 'express'
import healthRoutes from './healthRoutes.js'
import authRoutes from './authRoutes.js'
import serviceRoutes from './serviceRoutes.js'
import slotRoutes from './slotRoutes.js'
import appointmentRoutes from './appointmentRoutes.js'

// All API routes are mounted here under /api (see app.js).
// Future phases add: /admin, /ai
const router = Router()

router.use('/health', healthRoutes)
router.use('/auth', authRoutes)
router.use('/services', serviceRoutes)
router.use('/slots', slotRoutes)
router.use('/appointments', appointmentRoutes)

export default router
