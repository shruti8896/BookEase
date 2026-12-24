import { CircleCheck } from 'lucide-react'
import Button from '../ui/Button.jsx'
import Card from '../ui/Card.jsx'
import { formatDateIST, formatTimeIST } from '../../utils/format.js'

// Dashboard card: appointments whose time has passed but are still "booked",
// each with a "Mark completed" button (the parent asks for confirmation first).
function ReadyToCompleteList({ appointments, onComplete }) {
  return (
    <Card as="section" aria-labelledby="ready-heading">
      <h2 id="ready-heading" className="font-display text-xl font-semibold text-stone-900">
        Ready to mark as completed
      </h2>
      <p className="mt-1 text-sm text-stone-600">These appointments have ended but are still marked as booked.</p>

      {appointments.length === 0 ? (
        <p className="mt-4 flex items-center gap-2 text-sm text-stone-500">
          <CircleCheck className="size-4 text-emerald-600" aria-hidden="true" />
          All caught up — nothing waiting.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-stone-100">
          {appointments.map((appointment) => (
            <li key={appointment.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="font-medium text-stone-900">{appointment.customer?.name ?? 'Deleted customer'}</p>
                <p className="text-sm text-stone-600">
                  {appointment.serviceName} · {formatDateIST(appointment.startAt)} · {formatTimeIST(appointment.startAt)}
                </p>
              </div>
              <Button size="sm" variant="secondary" onClick={() => onComplete(appointment)}>
                <CircleCheck className="size-4" aria-hidden="true" />
                Mark completed
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export default ReadyToCompleteList
