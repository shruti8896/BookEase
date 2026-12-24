// Creates the salon's admin account: `npm run create-admin`
//
// This script is the ONLY way to create an admin. Public registration always creates customers.
// It reads ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD from backend/.env.
//
// Safe to run more than once:
//   - no account with that email  → creates the admin
//   - an admin with that email     → does nothing (the password is NOT changed)
//   - a CUSTOMER with that email   → stops with an error (it never silently promotes anyone)
//
// The password is never printed or logged.

import { z } from 'zod'
import { env } from '../config/env.js'
import { connectDatabase, disconnectDatabase } from '../config/db.js'
import { User, ensureIndexes } from '../models/index.js'
import { hashPassword } from '../utils/password.js'
import { nameSchema, emailSchema, newPasswordSchema } from '../schemas/authSchemas.js'

const ADMIN_PASSWORD_MIN_LENGTH = 12 // stricter than customers: this account controls the salon

const adminEnvSchema = z.object({
  ADMIN_NAME: nameSchema,
  ADMIN_EMAIL: emailSchema,
  ADMIN_PASSWORD: newPasswordSchema(ADMIN_PASSWORD_MIN_LENGTH),
})

function readAdminSettings() {
  // Empty values in .env ("ADMIN_NAME=") count as missing.
  const result = adminEnvSchema.safeParse({
    ADMIN_NAME: process.env.ADMIN_NAME || undefined,
    ADMIN_EMAIL: process.env.ADMIN_EMAIL || undefined,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || undefined,
  })

  if (!result.success) {
    // Print only the variable names and rules — never the values.
    console.error('❌ Please set the admin variables in backend/.env:')
    for (const issue of result.error.issues) {
      console.error(`   - ${issue.path.join('.')}: ${issue.message}`)
    }
    process.exit(1)
  }
  return result.data
}

async function main() {
  const admin = readAdminSettings()

  await connectDatabase(env.MONGODB_URI)
  try {
    await ensureIndexes() // the unique email index prevents duplicates

    const existingUser = await User.findOne({ email: admin.ADMIN_EMAIL })

    if (existingUser?.role === 'admin') {
      console.log(`ℹ️  Admin ${admin.ADMIN_EMAIL} already exists — nothing changed.`)
      return
    }
    if (existingUser) {
      console.error(
        `❌ ${admin.ADMIN_EMAIL} is already registered as a customer. ` +
          'Use a different ADMIN_EMAIL for the admin account.',
      )
      process.exitCode = 1
      return
    }

    await User.create({
      name: admin.ADMIN_NAME,
      email: admin.ADMIN_EMAIL,
      passwordHash: await hashPassword(admin.ADMIN_PASSWORD),
      role: 'admin',
    })
    console.log(`✅ Admin ${admin.ADMIN_EMAIL} created. You can now log in with it.`)
  } finally {
    await disconnectDatabase()
  }
}

main().catch((error) => {
  console.error('❌ Could not create the admin:', error.message)
  process.exit(1)
})
