import { Router } from 'express'
import {
  createAppointment,
  getMyAppointments,
  getMyAppointmentById,
  cancelMyAppointment,
} from '../controllers/appointmentController.js'
import { requireAuth, requireCustomer } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import {
  createAppointmentBodySchema,
  appointmentIdParamsSchema,
  myAppointmentsQuerySchema,
  cancelAppointmentBodySchema,
} from '../schemas/appointmentSchemas.js'

const router = Router()

// Every appointment route: must be logged in AND be a customer (admins get 403 here).
router.use(requireAuth, requireCustomer)

router.post('/', validate({ body: createAppointmentBodySchema }), createAppointment)
// "/my" must come before "/:id", otherwise "my" would be treated as an ID.
router.get('/my', validate({ query: myAppointmentsQuerySchema }), getMyAppointments)
router.get('/:id', validate({ params: appointmentIdParamsSchema }), getMyAppointmentById)
router.patch(
  '/:id/cancel',
  validate({ params: appointmentIdParamsSchema, body: cancelAppointmentBodySchema }),
  cancelMyAppointment,
)

export default router
