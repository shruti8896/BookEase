import { CalendarCheck, ClipboardList } from 'lucide-react'
import Container from '../ui/Container.jsx'
import Card from '../ui/Card.jsx'
import Button from '../ui/Button.jsx'
import ButtonLink from '../ui/ButtonLink.jsx'
import BookingSummary from './BookingSummary.jsx'

// Success screen shown after a booking is confirmed.
function BookingConfirmation({ service, dateKey, startAt, onBookAnother }) {
  return (
    <Container className="py-12 sm:py-16">
      <Card className="mx-auto max-w-lg text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-50">
          <CalendarCheck className="size-7 text-emerald-700" aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-3xl font-semibold text-stone-900">Booking confirmed</h1>
        <p className="mt-2 text-sm text-stone-500">
          Preview only — this booking is kept in this browser tab until you reload the page.
        </p>
        <div className="mt-6 text-left">
          <BookingSummary service={service} dateKey={dateKey} startAt={startAt} />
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
