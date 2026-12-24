import { CalendarDays, Clock, CircleX } from 'lucide-react'
import Card from '../ui/Card.jsx'
import Button from '../ui/Button.jsx'
import StatusBadge from './StatusBadge.jsx'
import { formatDateIST, formatINR, formatTimeIST } from '../../utils/format.js'

// One appointment row: service, price, date/time, status and an optional Cancel button.
function AppointmentCard({ appointment, canCancel, onCancel }) {
  return (
    <Card as="article" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-lg font-semibold text-stone-900">{appointment.serviceName}</h3>
          <StatusBadge status={appointment.status} />
        </div>
        <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-stone-600">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-4" aria-hidden="true" />
            {formatDateIST(appointment.startAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4" aria-hidden="true" />
            {formatTimeIST(appointment.startAt)} – {formatTimeIST(appointment.endAt)} IST
          </span>
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <p className="text-lg font-semibold tabular-nums text-stone-900">
          {formatINR(appointment.servicePrice)}
        </p>
        {canCancel && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onCancel(appointment)}
            aria-label={`Cancel ${appointment.serviceName} on ${formatDateIST(appointment.startAt)}`}
          >
            <CircleX className="size-4" aria-hidden="true" />
            Cancel
          </Button>
        )}
      </div>
    </Card>
  )
}

export default AppointmentCard
