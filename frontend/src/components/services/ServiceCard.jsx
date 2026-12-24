import { Clock } from 'lucide-react'
import ButtonLink from '../ui/ButtonLink.jsx'
import ImageWithFallback from '../ui/ImageWithFallback.jsx'
import { formatDuration, formatINR } from '../../utils/format.js'

// One service: image, name, description, price, duration and a Book Now button.
// Optional: `children` adds content under the description (the AI Advisor shows its reason
// there) and `bookLabel` changes the button text.
function ServiceCard({ service, headingLevel = 'h3', bookLabel = 'Book now', children }) {
  const Heading = headingLevel

  return (
    <article className="flex w-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-shadow hover:shadow-lg">
      <ImageWithFallback
        src={service.imageUrl}
        alt=""
        loading="lazy"
        decoding="async"
        width="800"
        height="600"
        className="aspect-4/3 w-full"
      />

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <Heading className="text-lg font-semibold text-stone-900">{service.name}</Heading>
        {service.description && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-stone-600">
            {service.description}
          </p>
        )}
        {children}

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
            {bookLabel}
          </ButtonLink>
        </div>
      </div>
    </article>
  )
}

export default ServiceCard
