import Badge from '../ui/Badge.jsx'

// Status colours from STYLE.md §1.2 — the label always shows in text too.
const STATUS_DISPLAY = {
  booked: { label: 'Booked', tone: 'info' },
  completed: { label: 'Completed', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
}

function StatusBadge({ status }) {
  const display = STATUS_DISPLAY[status] ?? { label: status, tone: 'neutral' }
  return <Badge tone={display.tone}>{display.label}</Badge>
}

export default StatusBadge
