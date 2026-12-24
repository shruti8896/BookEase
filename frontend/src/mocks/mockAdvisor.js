// TEMPORARY (preview data): SIMULATED recommendations — this is NOT artificial intelligence.
// It looks for simple keywords in the customer's text and picks matching services from the
// REAL service list (loaded from the backend), so "Book this service" links work.
// The real AI Beauty Advisor (OpenAI, called only from the backend) is built in Phases 13–14.

const MAX_RECOMMENDATIONS = 3
const PREVIEW_DELAY_MS = 800

// Words a customer might use → words that appear in our service names/descriptions.
const KEYWORD_HINTS = {
  hair: ['hair', 'haircut', 'wash', 'styling'],
  haircut: ['haircut', 'cut'],
  cut: ['haircut', 'cut'],
  style: ['styling', 'style'],
  skin: ['facial', 'skin'],
  face: ['facial'],
  glow: ['facial'],
  dull: ['facial'],
  nail: ['manicure', 'pedicure', 'nail'],
  nails: ['manicure', 'pedicure', 'nail'],
  hands: ['manicure'],
  feet: ['pedicure'],
  relax: ['massage'],
  stress: ['massage'],
  tired: ['massage'],
  headache: ['massage'],
}

function wordsIn(text) {
  return text.toLowerCase().match(/[a-z]+/g) ?? []
}

function scoreService(service, customerWords) {
  const serviceText = `${service.name} ${service.description}`.toLowerCase()
  let score = 0
  for (const word of customerWords) {
    const hints = KEYWORD_HINTS[word] ?? (word.length > 3 ? [word] : [])
    if (hints.some((hint) => serviceText.includes(hint))) score += 1
  }
  return score
}

export async function getPreviewRecommendations({ message, budget, services }) {
  await new Promise((resolve) => setTimeout(resolve, PREVIEW_DELAY_MS))

  const customerWords = wordsIn(message)
  let candidates = services
    .map((service) => ({ service, score: scoreService(service, customerWords) }))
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

    recommendations.push({
      ...service,
      reason: 'Preview: picked by simple keyword matching on your description, not by AI.',
    })
    totalPrice += service.price
  }

  const summary =
    recommendations.length > 0
      ? 'Simulated preview: these services matched words in your description and fit your budget.'
      : 'None of our services fit within this budget. Try increasing your budget a little.'

  return { recommendations, totalPrice, budget, summary, isPreview: true }
}
