import { Clock, Lightbulb } from 'lucide-react'
import Badge from '../ui/Badge.jsx'
import ButtonLink from '../ui/ButtonLink.jsx'
import ImageWithFallback from '../ui/ImageWithFallback.jsx'
import { formatDuration, formatINR } from '../../utils/format.js'

// One recommended service with the reason it was suggested and a link to book it.
function RecommendationCard({ recommendation }) {
  return (
    <article className="flex w-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <ImageWithFallback
        src={recommendation.image}
        alt={recommendation.imageAlt}
        loading="lazy"
        decoding="async"
        width="800"
        height="600"
        className="aspect-video w-full"
      />
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div>
          <Badge tone="brand">{recommendation.category}</Badge>
        </div>
        <h3 className="mt-3 text-lg font-semibold text-stone-900">{recommendation.name}</h3>
        <p className="mt-1 flex items-center gap-3 text-sm text-stone-600">
          <span className="font-semibold tabular-nums text-stone-900">
            {formatINR(recommendation.price)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-4" aria-hidden="true" />
            {formatDuration(recommendation.durationMinutes)}
          </span>
        </p>

        <div className="mt-4 rounded-lg bg-accent-100 p-3 text-sm text-stone-700">
          <p className="flex items-center gap-1.5 font-semibold text-accent-700">
            <Lightbulb className="size-4" aria-hidden="true" />
            Why it’s suggested
          </p>
          <p className="mt-1 leading-relaxed">{recommendation.reason}</p>
        </div>

        <div className="mt-auto pt-6">
          <ButtonLink
            to={`/book?serviceId=${encodeURIComponent(recommendation.id)}`}
            className="w-full"
            aria-label={`Book ${recommendation.name}`}
          >
            Book this service
          </ButtonLink>
        </div>
      </div>
    </article>
  )
}

export default RecommendationCard
