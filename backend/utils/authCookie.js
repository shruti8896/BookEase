import { env } from '../config/env.js'
import { AUTH_COOKIE_NAME, AUTH_COOKIE_MAX_AGE_MS } from '../constants.js'

// Cookie settings for the login token:
// - httpOnly: JavaScript in the browser cannot read it (protects against XSS token theft)
// - secure:   only sent over HTTPS in production (localhost uses plain http)
// - sameSite: 'lax' — not sent on cross-site POST/PATCH/DELETE (CSRF protection). This works
//             because in production the frontend calls the API through its own domain (proxy),
//             so the cookie is first-party.
const cookieOptions = {
  httpOnly: true,
  secure: env.isProduction,
  sameSite: 'lax',
  path: '/',
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, { ...cookieOptions, maxAge: AUTH_COOKIE_MAX_AGE_MS })
}

// Must use the same options as setAuthCookie, or the browser keeps the old cookie.
export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, cookieOptions)
}

export function readAuthCookie(req) {
  return req.cookies?.[AUTH_COOKIE_NAME]
}
