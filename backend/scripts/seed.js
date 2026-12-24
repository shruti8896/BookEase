// Development seed script: `npm run seed`
//
// Adds the six sample services and 30-minute slots (10:00–18:00 IST) for the next seven days.
// It is IDEMPOTENT and NON-DESTRUCTIVE:
//   - it never deletes or overwrites existing data,
//   - services are matched by name and slots by start time; existing ones are left unchanged,
//   - running it twice creates nothing new the second time.
// It never creates users or appointments.

import { env } from '../config/env.js'
import { connectDatabase, disconnectDatabase } from '../config/db.js'
import { Service, Slot, ensureIndexes } from '../models/index.js'
import { CLOSING_TIME, OPENING_TIME, SLOT_MINUTES } from '../constants.js'
import {
  addDaysToDateKey,
  addMinutes,
  istToUtc,
  minutesToTime,
  timeToMinutes,
  todayDateKeyIST,
} from '../utils/time.js'
import { SEED_SERVICES, SEED_SLOT_DAYS } from './seedData.js'

async function seedServices() {
  // $setOnInsert only writes when the document is new, so admin edits are never overwritten.
  const operations = SEED_SERVICES.map((service) => ({
    updateOne: {
      filter: { name: service.name },
      update: { $setOnInsert: { ...service, durationMinutes: SLOT_MINUTES, isActive: true } },
      upsert: true,
    },
  }))

  const result = await Service.bulkWrite(operations, { ordered: false })
  console.log(
    `Services: ${result.upsertedCount} created, ${SEED_SERVICES.length - result.upsertedCount} already existed`,
  )
}

// All future slot start times for the next SEED_SLOT_DAYS days (today included), in UTC.
function buildFutureSlotTimes(now = new Date()) {
  const times = []
  const firstDay = todayDateKeyIST(now)

  for (let dayOffset = 0; dayOffset < SEED_SLOT_DAYS; dayOffset += 1) {
    const dateKey = addDaysToDateKey(firstDay, dayOffset)

    for (
      let minutes = timeToMinutes(OPENING_TIME);
      minutes + SLOT_MINUTES <= timeToMinutes(CLOSING_TIME);
      minutes += SLOT_MINUTES
    ) {
      const startAt = istToUtc(dateKey, minutesToTime(minutes))
      if (startAt > now) times.push(startAt) // skip slots that have already started today
    }
  }
  return times
}

async function seedSlots() {
  const startTimes = buildFutureSlotTimes()

  const operations = startTimes.map((startAt) => ({
    updateOne: {
      filter: { startAt },
      update: {
        $setOnInsert: { startAt, endAt: addMinutes(startAt, SLOT_MINUTES), isActive: true },
      },
      upsert: true,
    },
  }))

  if (operations.length === 0) {
    console.log('Slots: nothing to create')
    return
  }

  const result = await Slot.bulkWrite(operations, { ordered: false })
  console.log(
    `Slots: ${result.upsertedCount} created, ${startTimes.length - result.upsertedCount} already existed ` +
      `(${OPENING_TIME}–${CLOSING_TIME} IST, next ${SEED_SLOT_DAYS} days)`,
  )
}

async function main() {
  if (env.isProduction) {
    console.error('❌ The seed script is for development only (NODE_ENV is "production").')
    process.exit(1)
  }

  await connectDatabase(env.MONGODB_URI)
  try {
    await ensureIndexes() // unique indexes make the upserts safe to repeat
    await seedServices()
    await seedSlots()
    console.log('✅ Seed complete')
  } finally {
    await disconnectDatabase()
  }
}

main().catch((error) => {
  console.error('❌ Seed failed:', error.message)
  process.exit(1)
})
