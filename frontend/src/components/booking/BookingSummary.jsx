import { formatDateKey, formatDuration, formatINR, formatTimeIST } from '../../utils/format.js'

// Read-only list of the booking details. Missing values show a dash.
function BookingSummary({ service, dateKey, startAt }) {
  const rows = [
    { label: 'Service', value: service?.name },
    { label: 'Duration', value: service && formatDuration(service.durationMinutes) },
    { label: 'Date', value: dateKey && formatDateKey(dateKey) },
    { label: 'Time', value: startAt && `${formatTimeIST(startAt)} IST` },
  ]

  return (
    <dl className="divide-y divide-stone-200 text-sm">
      {rows.map((row) => (
        <div key={row.label} className="flex justify-between gap-4 py-3">
          <dt className="text-stone-500">{row.label}</dt>
          <dd className="text-right font-medium text-stone-900">{row.value || '—'}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-4 py-3">
        <dt className="font-semibold text-stone-900">Total</dt>
        <dd className="text-lg font-semibold tabular-nums text-stone-900">
          {service ? formatINR(service.price) : '—'}
        </dd>
      </div>
    </dl>
  )
}

export default BookingSummary
