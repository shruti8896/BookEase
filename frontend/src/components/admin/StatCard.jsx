import Card from '../ui/Card.jsx'

// One number on the dashboard, e.g. "Booked · 12".
function StatCard({ icon: Icon, label, value, tone = 'brand' }) {
  const iconTones = {
    brand: 'bg-brand-50 text-brand-600',
    accent: 'bg-accent-100 text-accent-700',
    info: 'bg-sky-50 text-sky-700',
    success: 'bg-emerald-50 text-emerald-700',
    danger: 'bg-red-50 text-red-700',
  }

  return (
    <Card className="flex items-center gap-4">
      <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${iconTones[tone]}`}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div>
        <p className="text-sm text-stone-600">{label}</p>
        <p className="text-2xl font-semibold text-stone-900">{value}</p>
      </div>
    </Card>
  )
}

export default StatCard
