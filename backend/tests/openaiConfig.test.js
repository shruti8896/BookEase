// Tests for config/openai.js. They never call OpenAI and never use the real API key:
// each case runs in a child process with its own made-up environment values.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const backendDir = fileURLToPath(new URL('..', import.meta.url))
const FAKE_KEY = 'sk-test-fake-key-for-unit-tests-only'

// Runs `code` as an ES module inside backend/ and returns its JSON output.
// Values set here win over backend/.env (dotenv never overwrites existing variables);
// an empty string counts as "not set".
function runWithEnv(aiEnv, code) {
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', code], {
    cwd: backendDir,
    encoding: 'utf8',
    env: {
      ...process.env,
      MONGODB_URI: 'mongodb://127.0.0.1:1/unused_test', // never connected in these tests
      JWT_SECRET: randomBytes(32).toString('hex'),
      FRONTEND_URL: 'http://localhost:5173',
      NODE_ENV: 'development',
      ...aiEnv,
    },
  })
  assert.equal(result.status, 0, result.stderr)
  return { output: JSON.parse(result.stdout.trim().split('\n').pop()), raw: result.stdout + result.stderr }
}

const TRY_GET_CONFIG = `
  import { getOpenAIConfig } from './config/openai.js'
  try {
    const { client, model } = getOpenAIConfig()
    const again = getOpenAIConfig()
    console.log(JSON.stringify({ ok: true, model, sameClient: client === again.client,
      timeout: client.timeout, maxRetries: client.maxRetries, hasResponses: typeof client.responses?.parse === 'function' }))
  } catch (error) {
    console.log(JSON.stringify({ ok: false, status: error.statusCode, message: error.message, errors: error.errors }))
  }`

test('both AI variables missing → 503 naming both, no crash', () => {
  const { output } = runWithEnv({ OPENAI_API_KEY: '', OPENAI_MODEL: '' }, TRY_GET_CONFIG)
  assert.equal(output.ok, false)
  assert.equal(output.status, 503)
  assert.match(output.message, /not available/)
  assert.deepEqual(output.errors.map((e) => e.field), ['OPENAI_API_KEY', 'OPENAI_MODEL'])
})

test('only the model missing → 503 naming OPENAI_MODEL, key never shown', () => {
  const { output, raw } = runWithEnv({ OPENAI_API_KEY: FAKE_KEY, OPENAI_MODEL: '' }, TRY_GET_CONFIG)
  assert.equal(output.status, 503)
  assert.deepEqual(output.errors.map((e) => e.field), ['OPENAI_MODEL'])
  assert.ok(!raw.includes(FAKE_KEY), 'the API key must never appear in output')
})

test('production hides variable names from the response', () => {
  const { output } = runWithEnv({ OPENAI_API_KEY: '', OPENAI_MODEL: '', NODE_ENV: 'production' }, TRY_GET_CONFIG)
  assert.equal(output.status, 503)
  assert.deepEqual(output.errors, [])
})

test('both set → one client with timeout and retry limits (no network call)', () => {
  const { output, raw } = runWithEnv({ OPENAI_API_KEY: FAKE_KEY, OPENAI_MODEL: 'test-model' }, TRY_GET_CONFIG)
  assert.deepEqual(output, { ok: true, model: 'test-model', sameClient: true, timeout: 20000, maxRetries: 1, hasResponses: true })
  assert.ok(!raw.includes(FAKE_KEY))
})

test('startup status line names missing variables only, never the key', () => {
  const missing = runWithEnv({ OPENAI_API_KEY: FAKE_KEY, OPENAI_MODEL: '' },
    `import { logAiStatus } from './config/openai.js'; logAiStatus(); console.log('{}')`)
  assert.match(missing.raw, /AI Advisor not configured — missing OPENAI_MODEL/)
  assert.ok(!missing.raw.includes(FAKE_KEY))

  const ready = runWithEnv({ OPENAI_API_KEY: FAKE_KEY, OPENAI_MODEL: 'test-model' },
    `import { logAiStatus } from './config/openai.js'; logAiStatus(); console.log('{}')`)
  assert.match(ready.raw, /AI Advisor configured \(model: test-model\)/)
  assert.ok(!ready.raw.includes(FAKE_KEY))
})

test('the website still loads without AI configuration', () => {
  const { output } = runWithEnv({ OPENAI_API_KEY: '', OPENAI_MODEL: '' },
    `import { app } from './app.js'; console.log(JSON.stringify({ loaded: typeof app === 'function' }))`)
  assert.deepEqual(output, { loaded: true })
})
