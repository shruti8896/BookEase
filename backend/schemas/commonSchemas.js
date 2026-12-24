import { z } from 'zod'
import { isValidDateKey } from '../utils/time.js'

// A MongoDB ObjectId: 24 hexadecimal characters.
export const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, 'Must be a valid ID')

// An IST calendar date "YYYY-MM-DD" that really exists (rejects 2026-02-30).
export const dateKeySchema = z
  .string({
    error: (issue) =>
      issue.input === undefined
        ? 'Date is required (format YYYY-MM-DD)'
        : 'Date must be a single value in the format YYYY-MM-DD',
  })
  .refine(isValidDateKey, 'Date must be a real date in the format YYYY-MM-DD')
