import { Router } from 'express'
import healthRoutes from './healthRoutes.js'

// All API routes are mounted here under /api (see app.js).
// Future phases add: /auth, /services, /slots, /appointments, /admin, /ai
const router = Router()

router.use('/health', healthRoutes)

export default router
