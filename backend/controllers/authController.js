import { User } from '../models/index.js'
import { ApiError } from '../utils/ApiError.js'
import { hashPassword, checkPassword, DUMMY_PASSWORD_HASH } from '../utils/password.js'
import { signToken } from '../utils/jwt.js'
import { setAuthCookie, clearAuthCookie } from '../utils/authCookie.js'
import { toPublicUser } from '../utils/publicUser.js'

const INVALID_CREDENTIALS = 'Invalid email or password'

// Signs a token, puts it in the HTTP-only cookie and replies with the safe profile only.
// The token itself is NEVER put in the response body.
function sendLoggedInUser(res, user, statusCode) {
  setAuthCookie(res, signToken(user._id))
  res.status(statusCode).json({ success: true, data: { user: toPublicUser(user) } })
}

// POST /api/auth/register
export async function register(req, res) {
  const { name, email, phone, password } = req.validated.body

  const existingUser = await User.exists({ email })
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists', [
      { field: 'email', message: 'An account with this email already exists' },
    ])
  }

  // Build the user from validated fields only. The role is fixed here — public
  // registration can never create an admin. (If two requests race, the unique email
  // index still blocks the second one and the error handler returns 409.)
  const user = await User.create({
    name,
    email,
    phone,
    passwordHash: await hashPassword(password),
    role: 'customer',
  })

  sendLoggedInUser(res, user, 201)
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.validated.body

  const user = await User.findOne({ email }).select('+passwordHash')

  // Always run bcrypt, even for unknown emails, so both failures take the same time
  // and return the same message — nobody can find out which emails are registered.
  const passwordMatches = await checkPassword(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH)
  if (!user || !passwordMatches) {
    throw new ApiError(401, INVALID_CREDENTIALS)
  }

  sendLoggedInUser(res, user, 200)
}

// POST /api/auth/logout — safe to call even when not logged in.
export function logout(req, res) {
  clearAuthCookie(res)
  res.json({ success: true, data: { message: 'Logged out' } })
}

// GET /api/auth/me — requireAuth has already loaded the user from the database.
export function getCurrentUser(req, res) {
  res.json({ success: true, data: { user: req.user } })
}
