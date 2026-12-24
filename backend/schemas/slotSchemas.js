import { z } from 'zod'
import { dateKeySchema } from './commonSchemas.js'

// GET /api/slots?date=YYYY-MM-DD  (date is the salon's calendar date in IST)
export const availableSlotsQuerySchema = z.object({ date: dateKeySchema }).strict()
