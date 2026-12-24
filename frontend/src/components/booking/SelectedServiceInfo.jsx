import { Clock } from 'lucide-react'
import Badge from '../ui/Badge.jsx'
import ImageWithFallback from '../ui/ImageWithFallback.jsx'
import { formatDuration, formatINR } from '../../utils/format.js'

// Small preview of the chosen service: image, name, price and duration.
function SelectedServiceInfo({ service }) {
  return (
    <div className="flex items-center gap-4 rounded-lg bg-stone-50 p-3">
      <ImageWithFallback
        src={service.image}
        alt=""
        width="96"
        height="96"
        className="size-20 shrink-0 rounded-lg"
      />
      <div className="min-w-0">
        <Badge tone="brand">{service.category}</Badge>
        <p className="mt-1 font-semibold text-stone-900">{service.name}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-stone-600">
          <span className="font-semibold tabular-nums text-stone-900">{formatINR(service.price)}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-4" aria-hidden="true" />
            {formatDuration(service.durationMinutes)}
          </span>
        </p>
      </div>
    </div>
  )
}

export default SelectedServiceInfo
