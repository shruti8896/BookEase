import { User } from '../models/index.js'
import { ApiError } from '../utils/ApiError.js'
import { verifyToken } from '../utils/jwt.js'
import { readAuthCookie, clearAuthCookie } from '../utils/authCookie.js'
import { toPublicUser } from '../utils/publicUser.js'
import { objectIdSchema } from '../schemas/commonSchemas.js'

const NOT_LOGGED_IN = 'Please log in to continue'

// Checks the login cookie and loads the CURRENT user from the database.
// Sets req.user = { id, name, email, phone, role }.
// The role comes from the database, never from the token, so a changed or deleted
// account takes effect immediately.
export async function requireAuth(req, res, next) {
  const token = readAuthCookie(req)
  if (!token) {
    throw new ApiError(401, NOT_LOGGED_IN)
  }

  const payload = verifyToken(token)
  const userId = payload?.sub
  if (!objectIdSchema.safeParse(userId).success) {
    clearAuthCookie(res) // invalid or expired — remove it so the browser stops sending it
    throw new ApiError(401, NOT_LOGGED_IN)
  }

  const user = await User.findById(userId)
  if (!user) {
    clearAuthCookie(res) // the account no longer exists
    throw new ApiError(401, NOT_LOGGED_IN)
  }

  req.user = toPublicUser(user)
  next()
}

// Allows only the given roles. Always use AFTER requireAuth.
//   router.get('/admin/stats', requireAuth, requireRole('admin'), getStats)
export function requireRole(...allowedRoles) {
  return function checkRole(req, res, next) {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      throw new ApiError(403, 'You do not have permission to do this')
    }
    next()
  }
}

// Shortcuts used by later phases (admin pages; customer-only booking and AI advisor).
export const requireAdmin = requireRole('admin')
export const requireCustomer = requireRole('customer')
