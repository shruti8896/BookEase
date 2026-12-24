// Reads and checks ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD from backend/.env.
// Shared by createAdmin.js and updateAdmin.js. Values are never printed.

import { z } from 'zod'
import { nameSchema, emailSchema, newPasswordSchema } from '../schemas/authSchemas.js'

const ADMIN_PASSWORD_MIN_LENGTH = 12 // stricter than customers: this account controls the salon

const adminEnvSchema = z.object({
  ADMIN_NAME: nameSchema,
  ADMIN_EMAIL: emailSchema,
  ADMIN_PASSWORD: newPasswordSchema(ADMIN_PASSWORD_MIN_LENGTH),
})

export function readAdminSettings() {
  // Empty values in .env ("ADMIN_NAME=") count as missing.
  const result = adminEnvSchema.safeParse({
    ADMIN_NAME: process.env.ADMIN_NAME || undefined,
    ADMIN_EMAIL: process.env.ADMIN_EMAIL || undefined,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || undefined,
  })

  if (!result.success) {
    // Print only the variable names and rules — never the values.
    console.error('❌ Please set the admin variables in backend/.env:')
    for (const issue of result.error.issues) {
      console.error(`   - ${issue.path.join('.')}: ${issue.message}`)
    }
    process.exit(1)
  }
  return result.data
}
