// Tests for TRUST_PROXY_HOPS (app.js): which IP address the rate limits see.
// Each case runs in a child process with made-up environment values; nothing connects to MongoDB.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const backendDir = fileURLToPath(new URL('..', import.meta.url))

function runWithEnv(extraEnv, code) {
  return spawnSync(process.execPath, ['--input-type=module', '-e', code], {
    cwd: backendDir,
    encoding: 'utf8',
    env: {
      ...process.env,
      MONGODB_URI: 'mongodb://127.0.0.1:1/unused_test', // never connected in these tests
      JWT_SECRET: randomBytes(32).toString('hex'),
      FRONTEND_URL: 'http://localhost:5173',
      NODE_ENV: 'development',
      TRUST_PROXY_HOPS: '',
      ...extraEnv,
    },
  })
}

// A request that went: visitor 203.0.113.7 → Vercel (10.0.0.2) → Render's proxy (10.0.0.3) → API.
// Prints the IP Express would use as req.ip: starting from the direct connection, it walks back
// through X-Forwarded-For for as long as Express trusts the current address.
const SEEN_IP = `
  import { app } from './app.js'
  const isTrusted = app.get('trust proxy fn')
  const addresses = ['10.0.0.3', '10.0.0.2', '203.0.113.7'] // nearest first
  let i = 0
  while (i < addresses.length - 1 && isTrusted(addresses[i], i)) i += 1
  console.log(JSON.stringify({ setting: app.get('trust proxy'), ip: addresses[i] }))`

function seenIp(extraEnv) {
  const result = runWithEnv(extraEnv, SEEN_IP)
  assert.equal(result.status, 0, result.stderr)
  return JSON.parse(result.stdout.trim().split('\n').pop())
}

test('development default: proxy headers are ignored (no proxy locally)', () => {
  assert.equal(seenIp({}).ip, '10.0.0.3')
})

test('production default is unchanged: 1 hop (Render) — behind Vercel too, everyone shows as Vercel', () => {
  const result = seenIp({ NODE_ENV: 'production' })
  assert.equal(result.setting, 1)
  assert.equal(result.ip, '10.0.0.2')
})

test('TRUST_PROXY_HOPS=2 (Vercel + Render) finds the real visitor IP', () => {
  const result = seenIp({ NODE_ENV: 'production', TRUST_PROXY_HOPS: '2' })
  assert.equal(result.setting, 2)
  assert.equal(result.ip, '203.0.113.7')
})

test('an invalid TRUST_PROXY_HOPS stops the server with a clear message', () => {
  const result = runWithEnv({ TRUST_PROXY_HOPS: 'abc' }, "import './config/env.js'")
  assert.equal(result.status, 1)
  assert.match(result.stderr, /TRUST_PROXY_HOPS must be 0, 1, 2 or 3/)
})
