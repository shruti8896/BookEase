import { Lightbulb } from 'lucide-react'
import ServiceCard from '../services/ServiceCard.jsx'

// One recommended service, in the normal service card, plus why the AI suggested it.
// Name, price, duration and image come from our database (the backend checks them).
function RecommendationCard({ recommendation }) {
  const service = {
    id: recommendation.serviceId,
    name: recommendation.name,
    price: recommendation.price,
    durationMinutes: recommendation.durationMinutes,
    imageUrl: recommendation.imageUrl,
  }

  return (
    <ServiceCard service={service} bookLabel="Book service">
      <div className="mt-3 rounded-lg bg-accent-100 p-3 text-sm text-stone-700">
        <p className="flex items-center gap-1.5 font-semibold text-accent-700">
          <Lightbulb className="size-4" aria-hidden="true" />
          Why it’s suggested
        </p>
        <p className="mt-1 leading-relaxed">{recommendation.reason}</p>
      </div>
    </ServiceCard>
  )
}

export default RecommendationCard
