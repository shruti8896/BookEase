import Card from '../ui/Card.jsx'

// A numbered step on the booking page ("1. Choose a service" …).
function BookingStep({ number, title, children }) {
  const headingId = `booking-step-${number}`

  return (
    <Card as="section" aria-labelledby={headingId}>
      <h2 id={headingId} className="flex items-center gap-3 text-lg font-semibold text-stone-900">
        <span className="flex size-8 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">
          {number}
        </span>
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </Card>
  )
}

export default BookingStep
