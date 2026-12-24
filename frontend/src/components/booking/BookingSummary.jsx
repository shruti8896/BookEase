import { formatDateIST, formatDateKey, formatDuration, formatINR, formatTimeIST } from '../../utils/format.js'

// Read-only list of the booking details. Missing values show a dash.
// Pass startAt (UTC ISO) for the date and time; dateKey is used while no time is chosen yet.
function BookingSummary({ serviceName, durationMinutes, price, startAt, dateKey }) {
  const dateText = startAt ? formatDateIST(startAt) : dateKey && formatDateKey(dateKey)
  const rows = [
    { label: 'Service', value: serviceName },
    { label: 'Duration', value: durationMinutes && formatDuration(durationMinutes) },
    { label: 'Date', value: dateText },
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
          {price === undefined ? '—' : formatINR(price)}
        </dd>
      </div>
    </dl>
  )
}

export default BookingSummary
