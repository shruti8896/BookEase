// Reads and checks environment variables in ONE place.
// Other files import `env` from here instead of using process.env directly.
//
// Never log the values from this file — they contain secrets.

import 'dotenv/config' // loads variables from backend/.env into process.env
import { z } from 'zod'

// Empty strings in .env (e.g. "OPENAI_API_KEY=") are treated as "not set".
const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined))

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),

  // Required now: the server cannot start without a database.
  MONGODB_URI: z
    .string()
    .trim()
    .min(1, 'MONGODB_URI is missing. Add your MongoDB connection string to backend/.env'),

  // Exact frontend origin for CORS, e.g. http://localhost:5173 (no trailing slash).
  FRONTEND_URL: z
    .url('FRONTEND_URL must be a full URL such as http://localhost:5173')
    .transform((url) => url.replace(/\/+$/, '')),

  // Needed later (authentication / AI phases) — optional at startup.
  JWT_SECRET: optionalText,
  OPENAI_API_KEY: optionalText,
  OPENAI_MODEL: optionalText,
})

const result = envSchema.safeParse(process.env)

if (!result.success) {
  // Print only variable NAMES and what is wrong — never the values.
  console.error('\n❌ Invalid environment configuration (backend/.env):')
  for (const issue of result.error.issues) {
    console.error(`   - ${issue.path.join('.')}: ${issue.message}`)
  }
  console.error('   See backend/.env.example for the full list of variables.\n')
  process.exit(1)
}

export const env = {
  ...result.data,
  isProduction: result.data.NODE_ENV === 'production',
}
