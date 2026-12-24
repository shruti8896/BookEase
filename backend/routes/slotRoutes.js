import { Router } from 'express'
import { validate } from '../middleware/validate.js'
import { availableSlotsQuerySchema } from '../schemas/slotSchemas.js'
import { getAvailableSlots } from '../controllers/slotController.js'

const router = Router()

router.get('/', validate({ query: availableSlotsQuerySchema }), getAvailableSlots)

export default router
