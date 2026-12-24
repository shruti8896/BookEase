// Creates the salon's admin account: `npm run create-admin`
//
// This script is the ONLY way to create an admin. Public registration always creates customers.
// It reads ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD from backend/.env.
//
// Safe to run more than once:
//   - no account with that email  → creates the admin
//   - an admin with that email     → does nothing (to change details: npm run update-admin)
//   - a CUSTOMER with that email   → stops with an error (it never silently promotes anyone)
//
// The password is never printed or logged.

import { env } from '../config/env.js'
import { connectDatabase, disconnectDatabase } from '../config/db.js'
import { User, ensureIndexes } from '../models/index.js'
import { hashPassword } from '../utils/password.js'
import { readAdminSettings } from './adminSettings.js'

async function main() {
  const admin = readAdminSettings()

  await connectDatabase(env.MONGODB_URI)
  try {
    await ensureIndexes() // the unique email index prevents duplicates

    const existingUser = await User.findOne({ email: admin.ADMIN_EMAIL })

    if (existingUser?.role === 'admin') {
      console.log(`ℹ️  Admin ${admin.ADMIN_EMAIL} already exists — nothing changed. To change its details, run: npm run update-admin`)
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

    console.log(admin.ADMIN_PASSWORD)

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
