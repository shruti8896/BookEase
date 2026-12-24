// OpenAI client for the AI Beauty Advisor — used ONLY by the backend.
//
// The client is created lazily: on the first AI request, not when the server starts.
// So if OPENAI_API_KEY or OPENAI_MODEL is missing, the rest of the website (services, login,
// booking, admin) keeps working, and only AI requests get a clear "not configured" error.
//
// Never log or return the API key. Only variable NAMES are ever printed.

import OpenAI from 'openai'
import { env } from './env.js'
import { ApiError } from '../utils/ApiError.js'

// Stop waiting for OpenAI after 20 seconds, and retry a failed call only once,
// so a customer never waits too long (ARCHITECTURE.md §7).
export const OPENAI_TIMEOUT_MS = 20_000
export const OPENAI_MAX_RETRIES = 1

const REQUIRED_AI_SETTINGS = ['OPENAI_API_KEY', 'OPENAI_MODEL']

let openaiClient = null // created once, on first use

// Which AI variables are missing? Returns names only, e.g. ['OPENAI_API_KEY'].
// `settings` can be passed in tests; normally it is the checked env from config/env.js.
export function findMissingAiSettings(settings = env) {
  return REQUIRED_AI_SETTINGS.filter((name) => !settings[name])
}

export function isAiConfigured(settings = env) {
  return findMissingAiSettings(settings).length === 0
}

// The error AI routes return when the configuration is incomplete.
// 503 = "service unavailable": the problem is on our side, not the customer's request.
export function aiNotConfiguredError(missing) {
  return new ApiError(
    503,
    'The AI Beauty Advisor is not available right now. Please try again later.',
    // Variable names are not secret; they tell the developer exactly what to fix.
    env.isProduction ? [] : missing.map((name) => ({ field: name, message: `${name} is not set in backend/.env` })),
  )
}

// Returns { client, model } for an AI request, or throws the 503 error above.
// Call it inside a request handler (never at the top of a file), e.g.:
//   const { client, model } = getOpenAIConfig()
export function getOpenAIConfig() {
  const missing = findMissingAiSettings()
  if (missing.length > 0) throw aiNotConfiguredError(missing)

  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: env.OPENAI_API_KEY,
      timeout: OPENAI_TIMEOUT_MS,
      maxRetries: OPENAI_MAX_RETRIES,
    })
  }
  return { client: openaiClient, model: env.OPENAI_MODEL }
}

// One line at startup so the developer knows the AI status. Names only, never values.
export function logAiStatus() {
  const missing = findMissingAiSettings()
  if (missing.length === 0) {
    console.log(`🤖 AI Advisor configured (model: ${env.OPENAI_MODEL})`)
  } else {
    console.log(`ℹ️  AI Advisor not configured — missing ${missing.join(', ')}. The rest of the site works normally.`)
  }
}
