import bcrypt from 'bcryptjs'
import { BCRYPT_SALT_ROUNDS } from '../constants.js'

export function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, BCRYPT_SALT_ROUNDS)
}

export function checkPassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash)
}

// A real bcrypt hash of a random value nobody knows. When a login email does not exist we
// still compare against this, so "unknown email" takes as long as "wrong password" and an
// attacker cannot tell the two apart by timing.
export const DUMMY_PASSWORD_HASH = bcrypt.hashSync(crypto.randomUUID(), BCRYPT_SALT_ROUNDS)
