import { Clock } from 'lucide-react'
import Badge from '../ui/Badge.jsx'
import ButtonLink from '../ui/ButtonLink.jsx'
import ImageWithFallback from '../ui/ImageWithFallback.jsx'
import { formatDuration, formatINR } from '../../utils/format.js'

// One service: image, category, name, description, price, duration and a Book Now button.
function ServiceCard({ service, headingLevel = 'h3' }) {
  const Heading = headingLevel

  return (
    <article className="flex w-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-shadow hover:shadow-lg">
      <ImageWithFallback
        src={service.image}
        alt={service.imageAlt}
        loading="lazy"
        decoding="async"
        width="800"
        height="600"
        className="aspect-4/3 w-full"
      />

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div>
          <Badge tone="brand">{service.category}</Badge>
        </div>
        <Heading className="mt-3 text-lg font-semibold text-stone-900">{service.name}</Heading>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-stone-600">
          {service.description}
        </p>

        <div className="mt-auto flex items-end justify-between gap-4 pt-6">
          <div>
            <p className="text-xl font-semibold tabular-nums text-stone-900">
              {formatINR(service.price)}
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-sm text-stone-500">
              <Clock className="size-4" aria-hidden="true" />
              {formatDuration(service.durationMinutes)}
            </p>
          </div>
          <ButtonLink
            to={`/book?serviceId=${encodeURIComponent(service.id)}`}
            aria-label={`Book ${service.name}`}
          >
            Book now
          </ButtonLink>
        </div>
      </div>
    </article>
  )
}

export default ServiceCard
