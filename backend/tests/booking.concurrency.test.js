// Repeatable concurrency test for booking: `npm test`
//
// It fires many booking requests for the SAME slot at the same time, through the real Express
// app, and checks that exactly one succeeds. It also checks that cancelling frees the slot and
// that switching a slot off cannot race with a booking.
//
// SAFETY: it runs only against a separate TEST database given in MONGODB_TEST_URI
// (backend/.env). The database name must contain "test" and must not be your main database.
// It creates its own service, slot and users, and deletes ONLY those documents at the end.
// If MONGODB_TEST_URI is empty, the test is skipped.

import { test, before, after } from 'node:test'
import mongoose from 'mongoose'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { env } from '../config/env.js' // also loads backend/.env
import { connectDatabase, disconnectDatabase } from '../config/db.js'
import { User, Service, Slot, Appointment, ensureIndexes } from '../models/index.js'
import { signToken } from '../utils/jwt.js'
import { setSlotActive } from '../services/slotService.js'
import { app } from '../app.js'

const TEST_URI = process.env.MONGODB_TEST_URI?.trim()
const PARALLEL_REQUESTS = 10

function databaseName(uri) {
  return new URL(uri).pathname.replace('/', '')
}

function skipReason() {
  if (!TEST_URI) return 'MONGODB_TEST_URI is not set in backend/.env'
  if (TEST_URI === env.MONGODB_URI) return 'MONGODB_TEST_URI must not be the main MONGODB_URI'
  if (!databaseName(TEST_URI).includes('test')) return 'the MONGODB_TEST_URI database name must contain "test"'
  return null
}
const SKIP = skipReason() || false // a reason string skips the tests; false runs them

// Everything this run creates is tagged, so cleanup removes only our own data.
const runTag = randomUUID().slice(0, 8)
const created = { users: [], services: [], slots: [] }
let server
let baseUrl

async function createCustomer(index) {
  const user = await User.create({
    name: `Test Customer ${index}`,
    email: `concurrency-${runTag}-${index}@example.test`,
    phone: '9000000000',
    passwordHash: 'not-a-real-hash', // never logs in with a password; uses a signed cookie
    role: 'customer',
  })
  created.users.push(user._id)
  return { id: user._id, cookie: `be_token=${signToken(user._id)}` }
}

// A unique future slot (far in the future, minute chosen at random, so runs never collide).
async function createSlot() {
  const startAt = new Date(Date.UTC(2099, 0, 1) + Math.floor(Math.random() * 500000) * 30 * 60 * 1000)
  const slot = await Slot.create({ startAt, endAt: new Date(startAt.getTime() + 30 * 60 * 1000) })
  created.slots.push(slot._id)
  return slot
}

function book(customer, serviceId, slotId) {
  return fetch(`${baseUrl}/appointments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: customer.cookie },
    body: JSON.stringify({ serviceId: String(serviceId), slotId: String(slotId) }),
  })
}

function cancel(customer, appointmentId) {
  return fetch(`${baseUrl}/appointments/${appointmentId}/cancel`, {
    method: 'PATCH',
    headers: { Cookie: customer.cookie },
  })
}

before(async () => {
  if (SKIP) return
  await connectDatabase(TEST_URI)
  await ensureIndexes()
  server = app.listen(0)
  baseUrl = `http://127.0.0.1:${server.address().port}/api`
})

after(async () => {
  if (SKIP) return
  server?.close()
  // Delete only the documents this run created. ($in is ours, so it is marked trusted.)
  const ids = (list) => mongoose.trusted({ $in: list })
  await Appointment.deleteMany({ slotId: ids(created.slots) })
  await Slot.deleteMany({ _id: ids(created.slots) })
  await Service.deleteMany({ _id: ids(created.services) })
  await User.deleteMany({ _id: ids(created.users) })
  await disconnectDatabase()
})

test(`${PARALLEL_REQUESTS} customers book the same slot at once: exactly one succeeds`, { skip: SKIP }, async () => {
  const service = await Service.create({
    name: `Concurrency Test Service ${runTag}`,
    description: 'Created by the automated concurrency test',
    price: 500,
  })
  created.services.push(service._id)
  const slot = await createSlot()
  const customers = await Promise.all(
    Array.from({ length: PARALLEL_REQUESTS }, (_, index) => createCustomer(index)),
  )

  // 1) All requests at the same time.
  const responses = await Promise.all(customers.map((customer) => book(customer, service._id, slot._id)))
  const statuses = responses.map((response) => response.status)
  assert.equal(statuses.filter((status) => status === 201).length, 1, `statuses: ${statuses}`)
  assert.equal(statuses.filter((status) => status === 409).length, PARALLEL_REQUESTS - 1, `statuses: ${statuses}`)
  assert.equal(await Appointment.countDocuments({ slotId: slot._id, status: 'booked' }), 1)

  // 2) The winner cancels → the slot is free again → another customer can book it.
  const winnerIndex = statuses.indexOf(201)
  const { data } = await responses[winnerIndex].json()
  assert.equal((await cancel(customers[winnerIndex], data.appointment.id)).status, 200)
  const loserIndex = (winnerIndex + 1) % PARALLEL_REQUESTS
  assert.equal((await book(customers[loserIndex], service._id, slot._id)).status, 201)

  // 3) The same customer double-clicking "Book" on a new slot: still only one booking.
  const secondSlot = await createSlot()
  const doubleClick = await Promise.all([
    book(customers[0], service._id, secondSlot._id),
    book(customers[0], service._id, secondSlot._id),
  ])
  assert.deepEqual(doubleClick.map((r) => r.status).sort(), [201, 409])
})

test('switching a slot off while customers book it never leaves an inactive slot with a booking', { skip: SKIP }, async () => {
  const [service] = created.services
  const customers = await Promise.all([100, 101, 102].map(createCustomer))

  for (let round = 0; round < 5; round++) {
    const slot = await createSlot()
    // Bookings and the "switch off" race each other.
    const results = await Promise.allSettled([
      ...customers.map((customer) => book(customer, service, slot._id)),
      setSlotActive(slot._id, false),
    ])

    const fresh = await Slot.findById(slot._id).lean()
    const activeBookings = await Appointment.countDocuments({ slotId: slot._id, status: 'booked' })
    // Either it was booked first (slot stays on, one booking) or switched off first (no booking).
    const consistent = (fresh.isActive && activeBookings === 1) || (!fresh.isActive && activeBookings === 0)
    assert.ok(consistent, `round ${round}: isActive=${fresh.isActive}, bookings=${activeBookings}, results=${results.map((r) => r.status)}`)
  }
})
