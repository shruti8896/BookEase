// Admin access test: `npm test`
// Every /api/admin endpoint must answer 401 when logged out and 403 for a customer, and work
// for an admin. Uses the separate test database (see tests/helpers/testDatabase.js); it creates
// two users and deletes only those at the end.

import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import { randomUUID } from 'node:crypto'
import { TEST_URI, TEST_DB_SKIP } from './helpers/testDatabase.js'
import { connectDatabase, disconnectDatabase } from '../config/db.js'
import { User, ensureIndexes } from '../models/index.js'
import { signToken } from '../utils/jwt.js'
import { app } from '../app.js'

const SOME_ID = '0123456789abcdef01234567'
const ADMIN_ENDPOINTS = [
  ['GET', '/admin/stats'],
  ['GET', '/admin/services'],
  ['POST', '/admin/services', { name: 'Should Not Exist', description: 'Never created', price: 1 }],
  ['PATCH', `/admin/services/${SOME_ID}`, { price: 1 }],
  ['GET', '/admin/appointments'],
  ['PATCH', `/admin/appointments/${SOME_ID}/status`, { status: 'cancelled' }],
  ['GET', '/admin/slots?date=2099-01-01'],
  ['POST', '/admin/slots', { date: '2099-01-01', startTime: '10:00' }],
  ['PATCH', `/admin/slots/${SOME_ID}`, { isActive: false }],
]

const runTag = randomUUID().slice(0, 8)
const userIds = []
let server
let baseUrl
let customerCookie
let adminCookie

async function createUser(role) {
  const user = await User.create({
    name: `Access Test ${role}`,
    email: `access-${runTag}-${role}@example.test`,
    phone: role === 'customer' ? '9000000000' : undefined,
    passwordHash: 'not-a-real-hash',
    role,
  })
  userIds.push(user._id)
  return `be_token=${signToken(user._id)}`
}

function callEndpoint([method, path, body], cookie) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (cookie) headers.Cookie = cookie
  return fetch(`${baseUrl}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
}

before(async () => {
  if (TEST_DB_SKIP) return
  await connectDatabase(TEST_URI)
  await ensureIndexes()
  server = app.listen(0)
  baseUrl = `http://127.0.0.1:${server.address().port}/api`
  customerCookie = await createUser('customer')
  adminCookie = await createUser('admin')
})

after(async () => {
  if (TEST_DB_SKIP) return
  server?.close()
  // Only the two users created above. ($in is ours, so it is marked trusted.)
  await User.deleteMany({ _id: mongoose.trusted({ $in: userIds }) })
  await disconnectDatabase()
})

test('admin endpoints reject logged-out visitors (401)', { skip: TEST_DB_SKIP }, async () => {
  for (const endpoint of ADMIN_ENDPOINTS) {
    const response = await callEndpoint(endpoint)
    assert.equal(response.status, 401, `${endpoint[0]} ${endpoint[1]}`)
  }
})

test('admin endpoints reject customers (403)', { skip: TEST_DB_SKIP }, async () => {
  for (const endpoint of ADMIN_ENDPOINTS) {
    const response = await callEndpoint(endpoint, customerCookie)
    assert.equal(response.status, 403, `${endpoint[0]} ${endpoint[1]}`)
  }
})

test('an admin can read the dashboard stats', { skip: TEST_DB_SKIP }, async () => {
  const response = await callEndpoint(['GET', '/admin/stats'], adminCookie)
  assert.equal(response.status, 200)
  const body = await response.json()
  assert.equal(typeof body.data.stats.totalAppointments, 'number')
})
