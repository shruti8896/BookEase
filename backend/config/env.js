// Reads and checks environment variables in ONE place.
// Other files import `env` from here instead of using process.env directly.
//
// Never log the values from this file — they contain secrets.

import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import { z } from 'zod'

// Load backend/.env no matter which folder the command is run from.
// Variables that are already set (e.g. on Render) are NOT overwritten. A missing file is fine.
dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true })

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

  // Exact frontend origin for CORS and the CSRF check, e.g. http://localhost:5173 or
  // https://bookease.vercel.app. Reduced to its origin, so a trailing "/" or a path is ignored.
  FRONTEND_URL: z
    .url('FRONTEND_URL must be a full URL such as http://localhost:5173')
    .transform((url) => new URL(url).origin),

  // Signs login tokens. Required: login cannot work without it.
  JWT_SECRET: z
    .string({ error: 'JWT_SECRET is missing. Add a long random string to backend/.env' })
    .trim()
    .min(32, 'JWT_SECRET must be at least 32 characters long'),

  // Needed later (AI phase) — optional at startup.
  OPENAI_API_KEY: optionalText,
  OPENAI_MODEL: optionalText,

  // How many proxies sit in front of the API (used to find each visitor's real IP address for
  // rate limiting). Empty = default: 1 in production (Render), 0 locally. See .env.example.
  TRUST_PROXY_HOPS: optionalText
    .refine((value) => value === undefined || /^[0-3]$/.test(value), 'TRUST_PROXY_HOPS must be 0, 1, 2 or 3')
    .transform((value) => (value === undefined ? undefined : Number(value))),
})

// Browsers send "Origin: https://…" from the live site, so a production FRONTEND_URL must be https —
// otherwise every login and booking would be refused as "unexpected origin".
// (http://localhost stays allowed for trying NODE_ENV=production on your own computer.)
const productionEnvSchema = envSchema.refine(
  (values) =>
    values.NODE_ENV !== 'production' ||
    values.FRONTEND_URL.startsWith('https://') ||
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(values.FRONTEND_URL),
  { message: 'In production FRONTEND_URL must start with https:// (your Vercel URL)', path: ['FRONTEND_URL'] },
)

const result = productionEnvSchema.safeParse(process.env)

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
