// Updates the existing admin account: `npm run update-admin`
//
// Sets the admin's name, email and password to ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD
// from backend/.env. It never creates or deletes accounts and never promotes a customer.
//
// Which admin is updated?
//   - exactly one admin exists → that one
//   - more than one            → pass the CURRENT admin email:
//                                npm run update-admin -- current-admin@example.com
//   - none                     → run `npm run create-admin` instead
//
// The password is never printed or logged.

import { env } from '../config/env.js'
import { connectDatabase, disconnectDatabase } from '../config/db.js'
import { User, ensureIndexes } from '../models/index.js'
import { hashPassword } from '../utils/password.js'
import { emailSchema } from '../schemas/authSchemas.js'
import { readAdminSettings } from './adminSettings.js'

async function findAdminToUpdate(currentEmail) {
  if (currentEmail) {
    const admin = await User.findOne({ email: currentEmail, role: 'admin' })
    if (!admin) throw new Error(`No admin account with the email ${currentEmail}.`)
    return admin
  }

  const admins = await User.find({ role: 'admin' }).limit(2)
  if (admins.length === 0) throw new Error('There is no admin yet. Run `npm run create-admin` first.')
  if (admins.length > 1) {
    throw new Error(
      'More than one admin exists. Say which one to update: npm run update-admin -- current-admin@example.com',
    )
  }
  return admins[0]
}

async function main() {
  const settings = readAdminSettings()

  // Optional command-line argument: the admin's CURRENT email.
  const emailArgument = process.argv[2]
  const currentEmail = emailArgument ? emailSchema.parse(emailArgument) : null

  await connectDatabase(env.MONGODB_URI)
  try {
    await ensureIndexes()
    const admin = await findAdminToUpdate(currentEmail)

    // The new email must not belong to someone else (e.g. a customer account).
    const owner = await User.findOne({ email: settings.ADMIN_EMAIL })
    if (owner && !owner._id.equals(admin._id)) {
      throw new Error(
        `${settings.ADMIN_EMAIL} is already used by another account (${owner.role}). ` +
          'Choose a different ADMIN_EMAIL.',
      )
    }

    const oldEmail = admin.email
    admin.name = settings.ADMIN_NAME
    admin.email = settings.ADMIN_EMAIL
    admin.passwordHash = await hashPassword(settings.ADMIN_PASSWORD)
    await admin.save()

    console.log('✅ Admin account updated.')
    console.log(`   Name:  ${admin.name}`)
    console.log(`   Email: ${oldEmail === admin.email ? admin.email : `${oldEmail} → ${admin.email}`}`)
    console.log('   Password: changed to ADMIN_PASSWORD from .env')
    console.log('   Log out and log in again with these details.')
  } finally {
    await disconnectDatabase()
  }
}

main().catch((error) => {
  console.error('❌ Could not update the admin:', error.message)
  process.exit(1)
})
