import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { CalendarX, ClipboardList } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader.jsx'
import Container from '../components/ui/Container.jsx'
import Card from '../components/ui/Card.jsx'
import Select from '../components/ui/Select.jsx'
import Input from '../components/ui/Input.jsx'
import Button from '../components/ui/Button.jsx'
import ButtonLink from '../components/ui/ButtonLink.jsx'
import Alert from '../components/ui/Alert.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import LoadingState from '../components/ui/LoadingState.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import BookingStep from '../components/booking/BookingStep.jsx'
import SelectedServiceInfo from '../components/booking/SelectedServiceInfo.jsx'
import SlotPicker from '../components/booking/SlotPicker.jsx'
import BookingSummary from '../components/booking/BookingSummary.jsx'
import BookingConfirmation from '../components/booking/BookingConfirmation.jsx'
import { services } from '../data/services.js'
import { BOOKING_WINDOW_DAYS, addDaysToDateKey, todayDateKeyIST } from '../utils/dates.js'
import { fetchAvailableSlots } from '../mocks/mockSlots.js'
import { createBooking } from '../mocks/mockAppointments.js'

function BookPage() {
  const [searchParams] = useSearchParams()
  const serviceIdFromUrl = searchParams.get('serviceId')

  // Pre-select the service when arriving from "Book now" (/book?serviceId=…).
  const [serviceId, setServiceId] = useState(() =>
    services.some((service) => service.id === serviceIdFromUrl) ? serviceIdFromUrl : '',
  )
  const [dateKey, setDateKey] = useState('')
  const [dateError, setDateError] = useState('')
  const [slots, setSlots] = useState([])
  const [slotsStatus, setSlotsStatus] = useState('idle') // idle | loading | ready | error
  const [selectedStartAt, setSelectedStartAt] = useState('')
  const [isBooking, setIsBooking] = useState(false)
  const [bookingError, setBookingError] = useState('')
  const [confirmedBooking, setConfirmedBooking] = useState(null)

  // Remembers the latest slot request so an older, slower response can't overwrite a newer one.
  const latestRequestRef = useRef(0)

  const minDate = todayDateKeyIST()
  const maxDate = addDaysToDateKey(minDate, BOOKING_WINDOW_DAYS)
  const selectedService = services.find((service) => service.id === serviceId)
  const canConfirm = Boolean(selectedService && dateKey && selectedStartAt)

  async function loadSlots(newDateKey) {
    const requestId = latestRequestRef.current + 1
    latestRequestRef.current = requestId
    setSlotsStatus('loading')

    try {
      const freeSlots = await fetchAvailableSlots(newDateKey)
      if (requestId !== latestRequestRef.current) return
      setSlots(freeSlots)
      setSlotsStatus('ready')
    } catch {
      if (requestId !== latestRequestRef.current) return
      setSlotsStatus('error')
    }
  }

  function handleDateChange(event) {
    const newDateKey = event.target.value
    setDateKey(newDateKey)
    setSelectedStartAt('')
    setBookingError('')
    setSlots([])

    if (!newDateKey) {
      setDateError('')
      setSlotsStatus('idle')
      return
    }
    if (newDateKey < minDate || newDateKey > maxDate) {
      setDateError(`Please choose a date within the next ${BOOKING_WINDOW_DAYS} days.`)
      setSlotsStatus('idle')
      return
    }

    setDateError('')
    loadSlots(newDateKey)
  }

  async function handleConfirm() {
    if (!canConfirm) return
    setIsBooking(true)
    setBookingError('')

    try {
      const appointment = await createBooking({ serviceId, startAt: selectedStartAt })
      setConfirmedBooking(appointment)
    } catch (error) {
      setBookingError(error.message)
      setSelectedStartAt('')
      loadSlots(dateKey) // refresh the list so the taken slot disappears
    } finally {
      setIsBooking(false)
    }
  }

  function handleBookAnother() {
    setConfirmedBooking(null)
    setDateKey('')
    setSlots([])
    setSlotsStatus('idle')
    setSelectedStartAt('')
  }

  if (confirmedBooking) {
    return (
      <>
        <title>Booking confirmed — BookEase</title>
        <BookingConfirmation
          service={selectedService}
          dateKey={dateKey}
          startAt={confirmedBooking.startAt}
          onBookAnother={handleBookAnother}
        />
      </>
    )
  }

  return (
    <>
      <title>Book an appointment — BookEase</title>
      <PageHeader
        eyebrow="Book online"
        title="Book an appointment"
        description="Choose a service, pick a date and select a free 30-minute slot."
      >
        {/* Lets customers check existing bookings before making a new one */}
        <div className="mt-8 flex justify-center">
          <ButtonLink to="/my-appointments" variant="secondary">
            <ClipboardList className="size-4" aria-hidden="true" />
            View my appointments
          </ButtonLink>
        </div>
      </PageHeader>

      <Container className="pb-16 sm:pb-24">
        <Alert tone="info" title="Preview mode" className="mb-8">
          Times and availability below are sample data. Bookings are not saved to the salon yet.
        </Alert>

        <div className="grid items-start gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <BookingStep number={1} title="Choose a service">
              <div className="space-y-4">
                <Select
                  id="service"
                  label="Service"
                  required
                  value={serviceId}
                  onChange={(event) => setServiceId(event.target.value)}
                >
                  <option value="">Select a service…</option>
                  {services.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name}
                    </option>
                  ))}
                </Select>
                {selectedService && <SelectedServiceInfo service={selectedService} />}
              </div>
            </BookingStep>

            <BookingStep number={2} title="Choose a date">
              <Input
                id="date"
                type="date"
                label="Date"
                required
                min={minDate}
                max={maxDate}
                value={dateKey}
                onChange={handleDateChange}
                error={dateError}
                hint={`Open Monday to Saturday. You can book up to ${BOOKING_WINDOW_DAYS} days ahead.`}
                className="sm:max-w-xs"
              />
            </BookingStep>

            <BookingStep number={3} title="Choose a time">
              {slotsStatus === 'idle' && (
                <p className="text-sm text-stone-500">Choose a date to see the available times.</p>
              )}
              {slotsStatus === 'loading' && <LoadingState message="Finding available times…" />}
              {slotsStatus === 'error' && (
                <ErrorMessage
                  message="We couldn’t load the available times."
                  onRetry={() => loadSlots(dateKey)}
                />
              )}
              {slotsStatus === 'ready' && slots.length === 0 && (
                <EmptyState
                  icon={CalendarX}
                  title="No free slots on this date"
                  description="The salon may be closed or fully booked. Please try another date."
                />
              )}
              {slotsStatus === 'ready' && slots.length > 0 && (
                <SlotPicker
                  slots={slots}
                  selectedStartAt={selectedStartAt}
                  onSelect={setSelectedStartAt}
                />
              )}
            </BookingStep>
          </div>

          <Card as="aside" aria-labelledby="summary-title" className="lg:sticky lg:top-24">
            <h2 id="summary-title" className="text-lg font-semibold text-stone-900">
              Booking summary
            </h2>
            <div className="mt-4">
              <BookingSummary service={selectedService} dateKey={dateKey} startAt={selectedStartAt} />
            </div>

            {bookingError && (
              <div className="mt-4">
                <ErrorMessage title="Booking failed" message={bookingError} />
              </div>
            )}

            <Button
              size="lg"
              className="mt-6 w-full"
              onClick={handleConfirm}
              disabled={!canConfirm}
              loading={isBooking}
            >
              {isBooking ? 'Confirming…' : 'Confirm booking'}
            </Button>
            {!canConfirm && (
              <p className="mt-3 text-center text-sm text-stone-500">
                Select a service, date and time to continue.
              </p>
            )}
          </Card>
        </div>
      </Container>
    </>
  )
}

export default BookPage
