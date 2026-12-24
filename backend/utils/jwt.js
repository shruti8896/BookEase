import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { JWT_EXPIRES_IN } from '../constants.js'

// We always sign AND verify with this one algorithm. Pinning it on verify stops
// attacks that send a token with a different algorithm (e.g. "none").
const JWT_ALGORITHM = 'HS256'

// The token only holds the user's ID (sub = "subject"). No name, email or role:
// the role is always read fresh from the database (see middleware/auth.js).
export function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.JWT_SECRET, {
    algorithm: JWT_ALGORITHM,
    expiresIn: JWT_EXPIRES_IN,
  })
}

// Returns the payload, or null if the token is missing, tampered with or expired.
export function verifyToken(token) {
  try {
    return jwt.verify(token, env.JWT_SECRET, { algorithms: [JWT_ALGORITHM] })
  } catch {
    return null
  }
}
