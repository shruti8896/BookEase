import { z } from 'zod'

function idField(fieldName) {
  return z
    .string({ error: `${fieldName} is required` })
    .regex(/^[a-f\d]{24}$/i, `${fieldName} must be a valid ID`)
}

// POST /api/appointments — ONLY these two fields are accepted.
// .strict() rejects anything else (customerId, price, status, role…) with 400.
// Who is booking comes from the login cookie; name and price come from the database.
export const createAppointmentBodySchema = z
  .object({
    serviceId: idField('serviceId'),
    slotId: idField('slotId'),
  })
  .strict()

// GET /api/appointments/:id and PATCH /api/appointments/:id/cancel
export const appointmentIdParamsSchema = z.object({ id: idField('Appointment ID') }).strict()

// GET /api/appointments/my — no query parameters.
export const myAppointmentsQuerySchema = z.object({}).strict()

// PATCH /api/appointments/:id/cancel — no body (an empty JSON object is also fine).
export const cancelAppointmentBodySchema = z.object({}).strict().optional()
