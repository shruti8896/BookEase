import StatusBadge from '../appointments/StatusBadge.jsx'
import Button from '../ui/Button.jsx'
import { formatDateIST, formatTimeIST } from '../../utils/format.js'

// Mark completed / Cancel buttons for a booked appointment. The backend decides
// (canComplete / canCancel) and checks again on save. "Mark completed" is always shown for booked
// appointments so the admin can find it, but it only works once the time slot has ended.
function AppointmentActions({ appointment, onAction, layout }) {
  if (appointment.status !== 'booked') {
    return <span className="text-sm text-stone-400">—</span>
  }
  const hintId = `complete-hint-${layout}-${appointment.id}` // table and cards both exist in the page
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="secondary"
          disabled={!appointment.canComplete}
          aria-describedby={appointment.canComplete ? undefined : hintId}
          onClick={() => onAction(appointment, 'completed')}
        >
          Mark completed
        </Button>
        {appointment.canCancel && (
          <Button size="sm" variant="danger" onClick={() => onAction(appointment, 'cancelled')}>
            Cancel
          </Button>
        )}
      </div>
      {!appointment.canComplete && (
        <p id={hintId} className="mt-1 text-xs text-stone-500">
          Available after {formatTimeIST(appointment.endAt)}
        </p>
      )}
    </div>
  )
}

function customerName(appointment) {
  return appointment.customer?.name ?? 'Deleted customer'
}

// A table on wider screens, a list of cards on phones.
function AppointmentsTable({ appointments, onAction }) {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Customer</th>
              <th scope="col" className="px-4 py-3 font-medium">Service</th>
              <th scope="col" className="px-4 py-3 font-medium">Date</th>
              <th scope="col" className="px-4 py-3 font-medium">Time</th>
              <th scope="col" className="px-4 py-3 font-medium">Status</th>
              <th scope="col" className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {appointments.map((appointment) => (
              <tr key={appointment.id}>
                <td className="px-4 py-3">
                  <p className="font-medium text-stone-900">{customerName(appointment)}</p>
                  {appointment.customer?.phone && (
                    <p className="text-xs text-stone-500">{appointment.customer.phone}</p>
                  )}
                </td>
                <td className="px-4 py-3 text-stone-700">{appointment.serviceName}</td>
                <td className="whitespace-nowrap px-4 py-3 text-stone-700">{formatDateIST(appointment.startAt)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-stone-700">{formatTimeIST(appointment.startAt)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={appointment.status} />
                </td>
                <td className="px-4 py-3">
                  <AppointmentActions appointment={appointment} onAction={onAction} layout="table" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 md:hidden">
        {appointments.map((appointment) => (
          <li key={appointment.id} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-stone-900">{customerName(appointment)}</p>
                <p className="text-sm text-stone-600">{appointment.serviceName}</p>
              </div>
              <StatusBadge status={appointment.status} />
            </div>
            <p className="mt-2 text-sm text-stone-700">
              {formatDateIST(appointment.startAt)} · {formatTimeIST(appointment.startAt)}
            </p>
            {appointment.status === 'booked' && (
              <div className="mt-3">
                <AppointmentActions appointment={appointment} onAction={onAction} layout="card" />
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}

export default AppointmentsTable
