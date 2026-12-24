import { z } from 'zod'
import { objectIdSchema } from './commonSchemas.js'

// GET /api/services/:id
export const serviceIdParamsSchema = z.object({ id: objectIdSchema }).strict()

// GET /api/services — no query parameters are accepted (yet).
export const listServicesQuerySchema = z.object({}).strict()
