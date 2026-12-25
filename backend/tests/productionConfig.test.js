// Production settings: FRONTEND_URL checks, cookie flags and the health check outside the rate limit.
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

function lastJson(result) {
  assert.equal(result.status, 0, result.stderr)
  return JSON.parse(result.stdout.trim().split('\n').pop())
}

const PRINT_FRONTEND_URL = "import { env } from './config/env.js'; console.log(JSON.stringify(env.FRONTEND_URL))"

test('FRONTEND_URL is reduced to its origin (trailing slash or path ignored)', () => {
  const url = lastJson(runWithEnv({ FRONTEND_URL: 'https://bookease.vercel.app/some/path/' }, PRINT_FRONTEND_URL))
  assert.equal(url, 'https://bookease.vercel.app')
})

test('production refuses an http:// FRONTEND_URL that is not localhost', () => {
  const result = runWithEnv({ NODE_ENV: 'production', FRONTEND_URL: 'http://bookease.vercel.app' }, PRINT_FRONTEND_URL)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /FRONTEND_URL must start with https:\/\//)
})

test('production accepts https, and http://localhost for local testing', () => {
  assert.equal(lastJson(runWithEnv({ NODE_ENV: 'production', FRONTEND_URL: 'https://bookease.vercel.app' }, PRINT_FRONTEND_URL)), 'https://bookease.vercel.app')
  assert.equal(lastJson(runWithEnv({ NODE_ENV: 'production', FRONTEND_URL: 'http://localhost:4173' }, PRINT_FRONTEND_URL)), 'http://localhost:4173')
})

test('production login cookie is HttpOnly, Secure and SameSite=Lax', () => {
  const code = `
    import { setAuthCookie } from './utils/authCookie.js'
    const res = { cookie: (name, value, options) => console.log(JSON.stringify({ name, options })) }
    setAuthCookie(res, 'token')`
  const { name, options } = lastJson(runWithEnv({ NODE_ENV: 'production', FRONTEND_URL: 'https://bookease.vercel.app' }, code))
  assert.equal(name, 'be_token')
  assert.equal(options.httpOnly, true)
  assert.equal(options.secure, true)
  assert.equal(options.sameSite, 'lax')
})

test('the health check is not rate-limited; other API routes are', () => {
  const code = `
    import { app } from './app.js'
    const server = app.listen(0)
    const base = 'http://127.0.0.1:' + server.address().port
    const health = await fetch(base + '/api/health')
    const other = await fetch(base + '/api/does-not-exist')
    console.log(JSON.stringify({ healthStatus: health.status, healthLimit: health.headers.get('ratelimit'), otherLimit: other.headers.get('ratelimit') }))
    server.closeAllConnections()
    await new Promise((resolve) => server.close(resolve))`
  const output = lastJson(runWithEnv({}, code))
  assert.equal(output.healthStatus, 200)
  assert.equal(output.healthLimit, null)
  assert.match(output.otherLimit ?? '', /300-in-15min/)
})
