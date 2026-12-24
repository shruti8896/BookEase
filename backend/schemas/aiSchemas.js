import { z } from 'zod'

export const MAX_RECOMMENDATIONS = 3
export const REQUIREMENTS_MAX_LENGTH = 500
export const BUDGET_MAX = 1_000_000 // ₹10 lakh: far above any real salon visit, blocks absurd numbers

// POST /api/ai/recommend-services — ONLY these two fields are accepted.
export const recommendServicesBodySchema = z
  .object({
    requirements: z
      .string({ error: 'Please describe what you are looking for' })
      .trim()
      .min(1, 'Please describe what you are looking for')
      .max(REQUIREMENTS_MAX_LENGTH, `Requirements must be at most ${REQUIREMENTS_MAX_LENGTH} characters`),
    budget: z
      .number({ error: 'Budget must be a number' })
      .int('Budget must be a whole number of rupees')
      .positive('Budget must be more than ₹0')
      .max(BUDGET_MAX, 'Budget is too large'),
  })
  .strict()

// The shape we ASK OpenAI to return (sent as a JSON schema with Structured Outputs).
// The AI returns only IDs and reasons — never names or prices; those come from our database.
export const aiResponseFormatSchema = z.object({
  summary: z.string(),
  recommendations: z
    .array(
      z.object({
        serviceId: z.string(),
        reason: z.string(),
      }),
    )
    .max(MAX_RECOMMENDATIONS),
})

// What we ACCEPT back from OpenAI. Checked again ourselves — never trust the AI's output.
// (Slightly stricter than the format above: sensible lengths, no empty text.)
export const aiResponseSchema = z.object({
  summary: z.string().trim().min(1).max(1000),
  recommendations: z
    .array(
      z.object({
        serviceId: z.string().trim().min(1).max(50),
        reason: z.string().trim().min(1).max(500),
      }),
    )
    .max(MAX_RECOMMENDATIONS),
})
