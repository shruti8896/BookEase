import { env } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

// CSRF protection for requests that change data (POST, PUT, PATCH, DELETE).
// Works together with the SameSite=Lax cookie (utils/authCookie.js).
//
// Browsers always add an "Origin" header to these requests. If it is not our exact
// frontend, another website is trying to use the visitor's cookie, so we refuse.
// Tools like Postman or curl send no Origin; they are allowed because they cannot use
// a browser visitor's cookie anyway.
const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS']

export function checkOrigin(req, res, next) {
  if (SAFE_METHODS.includes(req.method)) {
    return next()
  }

  const origin = req.get('origin')
  const fetchSite = req.get('sec-fetch-site') // sent by modern browsers

  if ((origin && origin !== env.FRONTEND_URL) || fetchSite === 'cross-site') {
    throw new ApiError(403, 'Request blocked: unexpected origin')
  }

  // Bodies must be JSON. HTML forms (a classic CSRF trick) cannot send JSON.
  // Requests without a body (e.g. logout, often sent with "Content-Length: 0") are fine.
  const hasBody = Number(req.get('content-length')) > 0 || req.get('transfer-encoding') !== undefined
  if (hasBody && !req.is('application/json')) {
    throw new ApiError(415, 'Content-Type must be application/json')
  }

  next()
}
