import { request } from './client.js'

// Backend: backend/routes/aiRoutes.js (logged-in customers only; OpenAI is called by the backend).
// → { summary, recommendations: [{ serviceId, name, price, durationMinutes, imageUrl, reason }],
//     totalPrice, budget }
export function recommendServices({ requirements, budget }) {
  return request({ method: 'post', url: '/ai/recommend-services', data: { requirements, budget } })
}
