import { z } from 'zod'
import { PASSWORD_MIN_LENGTH, PASSWORD_MAX_BYTES } from '../constants.js'

// --- Reusable fields (also used by scripts/createAdmin.js) ---

export const nameSchema = z
  .string({ error: 'Name is required' })
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(60, 'Name must be at most 60 characters')

// Normalised: spaces trimmed and lower-cased, so "Asha@Mail.com " and "asha@mail.com" are one account.
export const emailSchema = z
  .string({ error: 'Email is required' })
  .trim()
  .toLowerCase()
  .max(254, 'Email is too long')
  .pipe(z.email('Enter a valid email address'))

// 10-digit Indian mobile number. Spaces are removed first ("98765 43210" is fine).
export const phoneSchema = z
  .string({ error: 'Phone number is required' })
  .transform((phone) => phone.replace(/\s/g, ''))
  .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'))

// New passwords. Not trimmed: spaces are allowed and count as characters.
// The byte check matters for emoji / non-English letters, which use several bytes each.
export function newPasswordSchema(minLength = PASSWORD_MIN_LENGTH) {
  return z
    .string({ error: 'Password is required' })
    .min(minLength, `Password must be at least ${minLength} characters`)
    .refine(
      (password) => Buffer.byteLength(password, 'utf8') <= PASSWORD_MAX_BYTES,
      `Password is too long (maximum ${PASSWORD_MAX_BYTES} bytes, about ${PASSWORD_MAX_BYTES} letters)`,
    )
}

// --- Request bodies ---

// .strict() rejects ANY extra field — e.g. { "role": "admin" } returns 400.
// The role is never read from the request; the controller always sets "customer".
export const registerBodySchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    password: newPasswordSchema(),
  })
  .strict()

// Login only checks that something was typed. Detailed password rules are NOT revealed here.
// The max length just stops huge strings being hashed.
export const loginBodySchema = z
  .object({
    email: emailSchema,
    password: z
      .string({ error: 'Password is required' })
      .min(1, 'Password is required')
      .max(200, 'Password is too long'),
  })
  .strict()
