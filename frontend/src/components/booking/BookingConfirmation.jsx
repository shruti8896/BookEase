import { CalendarCheck, ClipboardList } from 'lucide-react'
import Container from '../ui/Container.jsx'
import Card from '../ui/Card.jsx'
import Button from '../ui/Button.jsx'
import ButtonLink from '../ui/ButtonLink.jsx'
import BookingSummary from './BookingSummary.jsx'
import { SLOT_MINUTES } from '../../utils/dates.js'

// Success screen shown after a booking is confirmed. Shows what the SERVER saved
// (name and price snapshot, slot time), not what the form had.
function BookingConfirmation({ appointment, onBookAnother }) {
  return (
    <Container className="py-12 sm:py-16">
      <Card className="mx-auto max-w-lg text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-50">
          <CalendarCheck className="size-7 text-emerald-700" aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-3xl font-semibold text-stone-900">Booking confirmed</h1>
        <p className="mt-2 text-sm text-stone-500">
          Your appointment is booked. You can see or cancel it in My appointments.
        </p>
        <div className="mt-6 text-left">
          <BookingSummary
            serviceName={appointment.serviceName}
            durationMinutes={SLOT_MINUTES}
            price={appointment.price}
            startAt={appointment.startAt}
          />
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/my-appointments">
            <ClipboardList className="size-4" aria-hidden="true" />
            View my appointments
          </ButtonLink>
          <Button variant="secondary" onClick={onBookAnother}>
            Book another
          </Button>
        </div>
      </Card>
    </Container>
  )
}

export default BookingConfirmation
