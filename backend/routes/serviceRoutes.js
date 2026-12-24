import { Router } from 'express'
import { validate } from '../middleware/validate.js'
import { listServicesQuerySchema, serviceIdParamsSchema } from '../schemas/serviceSchemas.js'
import { getServiceById, listServices } from '../controllers/serviceController.js'

const router = Router()

router.get('/', validate({ query: listServicesQuerySchema }), listServices)
router.get('/:id', validate({ params: serviceIdParamsSchema }), getServiceById)

export default router
