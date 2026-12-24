import { CircleCheck, CircleX, Info, TriangleAlert } from 'lucide-react'

// Coloured message box (STYLE.md §5.6).
const TONES = {
  info: { classes: 'bg-sky-50 text-sky-800 ring-sky-600/20', icon: Info },
  success: { classes: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20', icon: CircleCheck },
  warning: { classes: 'bg-amber-50 text-amber-800 ring-amber-600/20', icon: TriangleAlert },
  error: { classes: 'bg-red-50 text-red-700 ring-red-600/20', icon: CircleX },
}

function Alert({ tone = 'info', title, children, action, className = '' }) {
  const { classes, icon: Icon } = TONES[tone]

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex gap-3 rounded-lg p-4 text-sm ring-1 ring-inset ${classes} ${className}`}
    >
      <Icon className="size-5 shrink-0" aria-hidden="true" />
      <div className="flex-1 space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="leading-relaxed">{children}</div>}
        {action && <div className="pt-2">{action}</div>}
      </div>
    </div>
  )
}

export default Alert
