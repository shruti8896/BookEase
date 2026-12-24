// AI Beauty Advisor: loads the menu, asks OpenAI (Responses API + Structured Outputs) and
// returns ONLY validated, real, affordable services. The rules live in aiRecommendationRules.js.
//
// Privacy: OpenAI receives the catalogue, the budget and the customer's requirements text —
// never their name, email, phone or password. Requirements text is never logged.

import {
  APIConnectionError,
  APIConnectionTimeoutError,
  APIError,
  AuthenticationError,
  BadRequestError,
  NotFoundError,
  PermissionDeniedError,
  RateLimitError,
} from 'openai'
import { zodTextFormat } from 'openai/helpers/zod'
import { getOpenAIConfig } from '../config/openai.js'
import { Service } from '../models/index.js'
import { ApiError } from '../utils/ApiError.js'
import { aiResponseFormatSchema, aiResponseSchema } from '../schemas/aiSchemas.js'
import {
  ADVISOR_INSTRUCTIONS,
  buildAdvisorInput,
  buildCatalogue,
  emptyResult,
  validateRecommendations,
} from './aiRecommendationRules.js'

// The answer is ~3 short reasons + a summary. 2000 leaves room for models that "think" first,
// while capping the cost of a single request.
export const AI_MAX_OUTPUT_TOKENS = 2000

const UNAVAILABLE_MESSAGE = 'The AI Beauty Advisor is not available right now. Please try again later.'
const INVALID_ANSWER_MESSAGE = 'The AI could not generate recommendations. Please try again.'
const REFUSED_SUMMARY =
  'Sorry, the advisor can only help with choosing salon services. Please describe the look or treatment you are interested in.'

export async function recommendServices({ requirements, budget }) {
  // 1. Real, active services that the customer can afford on their own.
  const activeServices = await Service.find({ isActive: true })
    .select('name description price durationMinutes imageUrl')
    .sort({ price: 1 })
    .lean()
  const catalogue = buildCatalogue(activeServices, budget)

  // 2. Nothing affordable → answer immediately, no OpenAI call (and no cost).
  if (catalogue.length === 0) return emptyResult(budget)

  // 3. Ask OpenAI. Throws a 503 here if OPENAI_API_KEY / OPENAI_MODEL are not set.
  const { client, model } = getOpenAIConfig()
  const aiOutput = await askOpenAI(client, model, buildAdvisorInput(catalogue, requirements, budget))
  if (aiOutput === null) return emptyResult(budget, REFUSED_SUMMARY)

  // 4. Never trust the AI: keep only real catalogue IDs, no duplicates, max 3, within budget.
  return validateRecommendations(aiOutput, catalogue, budget)
}

// Returns the Zod-checked AI answer, null if the model refused, or throws a friendly ApiError.
async function askOpenAI(client, model, input) {
  let response
  try {
    response = await client.responses.create({
      model,
      instructions: ADVISOR_INSTRUCTIONS,
      input,
      text: { format: zodTextFormat(aiResponseFormatSchema, 'service_recommendations') },
      max_output_tokens: AI_MAX_OUTPUT_TOKENS,
      store: false, // don't keep customer requests on OpenAI's side
    })
  } catch (error) {
    throw toFriendlyError(error)
  }

  if (response.status === 'incomplete') {
    console.error(`⚠️  AI response incomplete (${response.incomplete_details?.reason ?? 'unknown reason'})`)
    throw new ApiError(502, INVALID_ANSWER_MESSAGE)
  }

  if (hasRefusal(response)) return null

  // Structured Outputs should always give valid JSON in this shape — but we check anyway.
  let parsed
  try {
    parsed = JSON.parse(response.output_text)
  } catch {
    console.error('⚠️  AI response was not valid JSON')
    throw new ApiError(502, INVALID_ANSWER_MESSAGE)
  }
  const result = aiResponseSchema.safeParse(parsed)
  if (!result.success) {
    console.error('⚠️  AI response did not match the expected shape')
    throw new ApiError(502, INVALID_ANSWER_MESSAGE)
  }
  return result.data
}

function hasRefusal(response) {
  return (response.output ?? []).some(
    (item) => item.type === 'message' && (item.content ?? []).some((part) => part.type === 'refusal'),
  )
}

// OpenAI errors → messages a customer can understand. The server log gets the technical
// reason (status, code, request id) but never the API key or the customer's text.
function toFriendlyError(error) {
  if (error instanceof ApiError) return error

  const details = `status=${error.status ?? '-'} code=${error.code ?? '-'} request=${error.requestID ?? '-'}`

  if (error instanceof AuthenticationError || error instanceof PermissionDeniedError) {
    console.error(`❌ OpenAI rejected the API key — check OPENAI_API_KEY (${details})`)
    return new ApiError(503, UNAVAILABLE_MESSAGE)
  }
  if (error instanceof NotFoundError || error instanceof BadRequestError) {
    console.error(`❌ OpenAI rejected the request — check that OPENAI_MODEL exists and supports Structured Outputs (${details})`)
    return new ApiError(503, UNAVAILABLE_MESSAGE)
  }
  if (error instanceof RateLimitError) {
    const isOutOfCredit = error.code === 'insufficient_quota'
    console.error(`⚠️  OpenAI ${isOutOfCredit ? 'quota/billing limit reached' : 'rate limit reached'} (${details})`)
    return new ApiError(503, isOutOfCredit ? UNAVAILABLE_MESSAGE : 'The AI Beauty Advisor is busy right now. Please try again in a minute.')
  }
  if (error instanceof APIConnectionTimeoutError) {
    console.error('⚠️  OpenAI request timed out')
    return new ApiError(504, 'The AI took too long to answer. Please try again.')
  }
  if (error instanceof APIConnectionError) {
    console.error('⚠️  Could not reach OpenAI (network problem)')
    return new ApiError(503, UNAVAILABLE_MESSAGE)
  }
  if (error instanceof APIError) {
    console.error(`⚠️  OpenAI error (${details})`)
    return new ApiError(502, INVALID_ANSWER_MESSAGE)
  }
  return error // a bug in our own code → the normal 500 handler
}
