import { recommendServices } from '../services/aiService.js'

// POST /api/ai/recommend-services   body: { requirements, budget }
// Only the validated body is used. Who is asking (req.user) is NOT sent to OpenAI.
// Nothing is booked here: the customer chooses and books a recommendation themselves.
export async function recommendServicesHandler(req, res) {
  const { requirements, budget } = req.validated.body
  const result = await recommendServices({ requirements, budget })
  res.json({ success: true, data: result })
}
