import { z } from 'zod'
import { objectIdSchema, dateKeySchema } from './commonSchemas.js'
import { APPOINTMENT_STATUSES } from '../constants.js'

// Every object schema is .strict(): unknown fields are rejected with 400.

export const adminIdParamsSchema = z.object({ id: objectIdSchema }).strict()

// GET /api/admin/stats — no query parameters.
export const adminStatsQuerySchema = z.object({}).strict()

// ---------------- Services ----------------

const serviceName = z
  .string({ error: 'Name is required' })
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(80, 'Name must be at most 80 characters')
const serviceDescription = z
  .string({ error: 'Description is required' })
  .trim()
  .min(5, 'Description must be at least 5 characters')
  .max(500, 'Description must be at most 500 characters')
const servicePrice = z
  .number({ error: 'Price must be a number' })
  .int('Price must be a whole number of rupees')
  .min(0, 'Price cannot be negative')
  .max(100000, 'Price must be at most ₹1,00,000')
// An https image address, or "" for no image.
const serviceImageUrl = z.union([
  z.literal(''),
  z.url({ protocol: /^https$/, error: 'Image URL must be a full https:// address' }).max(500),
])

// GET /api/admin/services?status=active|inactive|all
export const adminServicesQuerySchema = z
  .object({ status: z.enum(['all', 'active', 'inactive']).default('all') })
  .strict()

// POST /api/admin/services — durationMinutes is not accepted: every service is 30 minutes.
export const createServiceBodySchema = z
  .object({
    name: serviceName,
    description: serviceDescription,
    price: servicePrice,
    imageUrl: serviceImageUrl.default(''),
    isActive: z.boolean().default(true),
  })
  .strict()

// PATCH /api/admin/services/:id — any of these fields; setting isActive:false deactivates.
// (There is no DELETE: services are deactivated so past appointments keep pointing to them.)
export const updateServiceBodySchema = z
  .object({
    name: serviceName.optional(),
    description: serviceDescription.optional(),
    price: servicePrice.optional(),
    imageUrl: serviceImageUrl.optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine((body) => Object.keys(body).length > 0, 'Send at least one field to change')

// ---------------- Appointments ----------------

// GET /api/admin/appointments?status=booked&date=2026-12-25&page=1&limit=50
export const adminAppointmentsQuerySchema = z
  .object({
    status: z.enum(APPOINTMENT_STATUSES).optional(),
    date: dateKeySchema.optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(50),
  })
  .strict()

// PATCH /api/admin/appointments/:id/status — the only allowed new statuses.
export const updateAppointmentStatusBodySchema = z
  .object({
    status: z.enum(['completed', 'cancelled'], {
      error: 'Status must be "completed" or "cancelled"',
    }),
  })
  .strict()

// ---------------- Slots ----------------

// "HH:mm" on the hour or half hour, e.g. "10:00" or "14:30".
const halfHourTime = z
  .string({ error: 'Time is required (HH:mm)' })
  .regex(/^([01]\d|2[0-3]):(00|30)$/, 'Time must be HH:mm on the hour or half hour (e.g. 10:00, 10:30)')

// GET /api/admin/slots?date=YYYY-MM-DD
export const adminSlotsQuerySchema = z.object({ date: dateKeySchema }).strict()

// POST /api/admin/slots
//   { "date": "2026-12-26", "startTime": "10:00" }                     → one slot 10:00–10:30
//   { "date": "2026-12-26", "startTime": "10:00", "endTime": "13:00" } → six slots 10:00…12:30
export const createSlotsBodySchema = z
  .object({
    date: dateKeySchema,
    startTime: halfHourTime,
    endTime: halfHourTime.optional(),
  })
  .strict()
  .refine((body) => !body.endTime || body.endTime > body.startTime, {
    message: 'endTime must be later than startTime',
    path: ['endTime'],
  })

// PATCH /api/admin/slots/:id — switch a slot on or off.
export const updateSlotBodySchema = z
  .object({ isActive: z.boolean({ error: 'isActive must be true or false' }) })
  .strict()
