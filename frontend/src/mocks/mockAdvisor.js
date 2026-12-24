// TEMPORARY (preview data): SIMULATED recommendations — this is NOT artificial intelligence.
// It matches simple keywords so the page layout can be previewed.
// The real AI Beauty Advisor (OpenAI, called only from the backend) is built in Phases 13–14.

import { services } from '../data/services.js'
import { wait } from './wait.js'

const MAX_RECOMMENDATIONS = 3

const KEYWORDS_BY_SERVICE = {
  'svc-haircut-styling': ['haircut', 'cut', 'trim', 'style', 'blow'],
  'svc-hair-spa': ['hair', 'frizz', 'dry', 'shine', 'damaged'],
  'svc-classic-facial': ['skin', 'glow', 'facial', 'dull', 'fresh', 'face'],
  'svc-gel-manicure': ['nail', 'manicure', 'hands'],
  'svc-party-makeup': ['makeup', 'party', 'wedding', 'reception', 'event', 'function'],
  'svc-aroma-massage': ['relax', 'stress', 'massage', 'tired', 'back', 'shoulder'],
}

const PREVIEW_REASONS = {
  'svc-haircut-styling': 'A fresh cut and blow-dry gives you a neat, polished finish.',
  'svc-hair-spa': 'Deep conditioning helps calm frizz and adds shine before a big day.',
  'svc-classic-facial': 'Cleansing and hydration give your skin a fresh, rested look.',
  'svc-gel-manicure': 'Long-lasting gel polish keeps your hands looking neat for days.',
  'svc-party-makeup': 'An event-ready look that lasts through the celebration.',
  'svc-aroma-massage': 'A calming massage helps you unwind and release tension.',
}

function countKeywordMatches(service, text) {
  const keywords = KEYWORDS_BY_SERVICE[service.id] ?? []
  return keywords.filter((word) => text.includes(word)).length
}

export async function getPreviewRecommendations({ message, budget }) {
  await wait(1200)

  const text = message.toLowerCase()
  let candidates = services
    .map((service) => ({ service, score: countKeywordMatches(service, text) }))
    .filter((item) => item.score > 0)

  // No keywords matched: fall back to the whole menu.
  if (candidates.length === 0) {
    candidates = services.map((service) => ({ service, score: 0 }))
  }

  // Best match first; cheaper first when equally good.
  candidates.sort((a, b) => b.score - a.score || a.service.price - b.service.price)

  // Same rules the real backend will enforce: max 3 services, total within budget.
  const recommendations = []
  let totalPrice = 0
  for (const { service } of candidates) {
    if (recommendations.length === MAX_RECOMMENDATIONS) break
    if (totalPrice + service.price > budget) continue

    recommendations.push({ ...service, reason: PREVIEW_REASONS[service.id] })
    totalPrice += service.price
  }

  const summary =
    recommendations.length > 0
      ? 'Based on what you described, these services could work well together within your budget.'
      : 'None of our services fit within this budget. Try increasing your budget a little.'

  return { recommendations, totalPrice, budget, summary, isPreview: true }
}
