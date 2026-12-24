// Simple form checks used for instant feedback in the browser.
// The backend will validate everything again with Zod — never rely on these alone.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const INDIAN_MOBILE_PATTERN = /^[6-9]\d{9}$/

export function isValidEmail(email) {
  return EMAIL_PATTERN.test(email.trim())
}

// 10-digit Indian mobile number starting with 6–9 (spaces are ignored).
export function isValidIndianMobile(phone) {
  return INDIAN_MOBILE_PATTERN.test(phone.replace(/\s/g, ''))
}

export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_LENGTH = 72

// True when an errors object has no messages.
export function hasNoErrors(errors) {
  return Object.values(errors).every((message) => !message)
}
