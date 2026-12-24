import Badge from '../ui/Badge.jsx'
import Button from '../ui/Button.jsx'
import { formatTimeIST } from '../../utils/format.js'

// What one slot is right now, for its badge.
function slotState(slot) {
  if (slot.booking) return { label: slot.booking.status === 'completed' ? 'Completed' : 'Booked', tone: 'info' }
  if (slot.isPast) return { label: 'Past', tone: 'neutral' }
  if (!slot.isActive) return { label: 'Off', tone: 'warning' }
  return { label: 'Available', tone: 'success' }
}

// Slots of one day. Only future slots without a booking can be switched on or off
// (the backend enforces this too).
function SlotList({ slots, togglingId, onToggle }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {slots.map((slot) => {
        const state = slotState(slot)
        const canToggle = !slot.isPast && !slot.booking
        return (
          <li
            key={slot.id}
            className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
              slot.isActive ? 'border-stone-200 bg-white' : 'border-dashed border-stone-300 bg-stone-50'
            }`}
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium text-stone-900">
                  {formatTimeIST(slot.startAt)} – {formatTimeIST(slot.endAt)}
                </p>
                <Badge tone={state.tone}>{state.label}</Badge>
              </div>
              {slot.booking && (
                <p className="mt-1 truncate text-sm text-stone-600">
                  {slot.booking.customerName ?? 'Deleted customer'} · {slot.booking.serviceName}
                </p>
              )}
            </div>
            {canToggle && (
              <Button
                size="sm"
                variant={slot.isActive ? 'ghost' : 'secondary'}
                onClick={() => onToggle(slot)}
                loading={togglingId === slot.id}
                disabled={togglingId !== null && togglingId !== slot.id}
              >
                {slot.isActive ? 'Turn off' : 'Turn on'}
              </Button>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export default SlotList
