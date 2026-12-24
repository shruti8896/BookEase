import { Router } from 'express'
import { requireAuth, requireAdmin } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import {
  adminIdParamsSchema,
  adminStatsQuerySchema,
  adminServicesQuerySchema,
  createServiceBodySchema,
  updateServiceBodySchema,
  adminAppointmentsQuerySchema,
  updateAppointmentStatusBodySchema,
  adminSlotsQuerySchema,
  createSlotsBodySchema,
  updateSlotBodySchema,
} from '../schemas/adminSchemas.js'
import { getStats } from '../controllers/admin/adminStatsController.js'
import { listAllServices, createService, updateService } from '../controllers/admin/adminServiceController.js'
import { listAppointments, updateAppointmentStatus } from '../controllers/admin/adminAppointmentController.js'
import { listSlots, addSlots, updateSlot } from '../controllers/admin/adminSlotController.js'

const router = Router()

// EVERY /api/admin route: must be logged in (401) AND have the admin role in the database (403).
router.use(requireAuth, requireAdmin)

// Admin data is private — never cache it.
router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})

router.get('/stats', validate({ query: adminStatsQuerySchema }), getStats)

router.get('/services', validate({ query: adminServicesQuerySchema }), listAllServices)
router.post('/services', validate({ body: createServiceBodySchema }), createService)
router.patch('/services/:id', validate({ params: adminIdParamsSchema, body: updateServiceBodySchema }), updateService)

router.get('/appointments', validate({ query: adminAppointmentsQuerySchema }), listAppointments)
router.patch(
  '/appointments/:id/status',
  validate({ params: adminIdParamsSchema, body: updateAppointmentStatusBodySchema }),
  updateAppointmentStatus,
)

router.get('/slots', validate({ query: adminSlotsQuerySchema }), listSlots)
router.post('/slots', validate({ body: createSlotsBodySchema }), addSlots)
router.patch('/slots/:id', validate({ params: adminIdParamsSchema, body: updateSlotBodySchema }), updateSlot)

export default router
