import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { CalendarX, ClipboardList, Scissors } from 'lucide-react'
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
import { useServices } from '../hooks/useServices.js'
import { BOOKING_WINDOW_DAYS, addDaysToDateKey, todayDateKeyIST } from '../utils/dates.js'
import { fetchAvailableSlots } from '../api/slotsApi.js'
import { createAppointment } from '../api/appointmentsApi.js'
import { getErrorMessage, getErrorStatus } from '../api/errors.js'

function BookPage() {
  const [searchParams] = useSearchParams()
  const { services, status: servicesStatus, reload: reloadServices } = useServices()

  // Pre-select the service from the URL (/book?serviceId=…), e.g. from a "Book now" button.
  // Until the user picks one, the URL value is used; it is ignored if no such service exists.
  const [chosenServiceId, setChosenServiceId] = useState(null)
  const serviceIdFromUrl = searchParams.get('serviceId') ?? ''
  const serviceId = chosenServiceId ?? serviceIdFromUrl
  const selectedService = services.find((service) => service.id === serviceId)

  const [dateKey, setDateKey] = useState('')
  const [dateError, setDateError] = useState('')
  const [slots, setSlots] = useState([])
  const [slotsStatus, setSlotsStatus] = useState('idle') // idle | loading | ready | error
  const [selectedSlotId, setSelectedSlotId] = useState('')
  const [isBooking, setIsBooking] = useState(false)
  const [bookingError, setBookingError] = useState('')
  const [confirmedBooking, setConfirmedBooking] = useState(null)

  // Remembers the latest slot request so an older, slower response can't overwrite a newer one.
  const latestRequestRef = useRef(0)

  const minDate = todayDateKeyIST()
  const maxDate = addDaysToDateKey(minDate, BOOKING_WINDOW_DAYS)
  const selectedSlot = slots.find((slot) => slot.id === selectedSlotId)
  const canConfirm = Boolean(selectedService && dateKey && selectedSlot)

  async function loadSlots(newDateKey) {
    const requestId = latestRequestRef.current + 1
    latestRequestRef.current = requestId
    setSlotsStatus('loading')

    try {
      const freeSlots = await fetchAvailableSlots(newDateKey)
      if (requestId !== latestRequestRef.current) return
      setSlots(freeSlots)
      setSlotsStatus('ready')
      // If the chosen slot was taken in the meantime, un-select it.
      setSelectedSlotId((current) => (freeSlots.some((slot) => slot.id === current) ? current : ''))
    } catch {
      if (requestId !== latestRequestRef.current) return
      setSlotsStatus('error')
    }
  }

  function handleServiceChange(event) {
    setChosenServiceId(event.target.value)
    setBookingError('')
  }

  function handleDateChange(event) {
    const newDateKey = event.target.value
    setDateKey(newDateKey)
    setSelectedSlotId('')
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
    if (!canConfirm || isBooking) return // also blocks double clicks
    setIsBooking(true)
    setBookingError('')

    try {
      // Only the two IDs are sent; the server works out the price and the customer.
      const appointment = await createAppointment({ serviceId: selectedService.id, slotId: selectedSlot.id })
      setConfirmedBooking(appointment)
    } catch (error) {
      const status = getErrorStatus(error)
      if (status === 409 || status === 422) {
        // 409: another customer took this slot a moment ago.
        // 422: the slot or service is no longer bookable (e.g. switched off or now in the past).
        setBookingError(getErrorMessage(error))
        setSelectedSlotId('')
      } else {
        setBookingError(getErrorMessage(error, 'We couldn’t complete your booking. Please try again.'))
      }
      loadSlots(dateKey) // refresh the list so taken slots disappear
    } finally {
      setIsBooking(false)
    }
  }

  // Back to the form with the same service and date, and fresh availability.
  function handleBookAnother() {
    setConfirmedBooking(null)
    setSelectedSlotId('')
    setBookingError('')
    if (dateKey) loadSlots(dateKey)
  }

  if (confirmedBooking) {
    return (
      <>
        <title>Booking confirmed — BookEase</title>
        <BookingConfirmation appointment={confirmedBooking} onBookAnother={handleBookAnother} />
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
        <div className="grid items-start gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <BookingStep number={1} title="Choose a service">
              {servicesStatus === 'loading' && <LoadingState message="Loading services…" />}
              {servicesStatus === 'error' && (
                <ErrorMessage message="We couldn’t load the services." onRetry={reloadServices} />
              )}
              {servicesStatus === 'ready' && services.length === 0 && (
                <EmptyState
                  icon={Scissors}
                  title="No services available"
                  description="There are no services to book right now. Please check back soon."
                />
              )}
              {servicesStatus === 'ready' && services.length > 0 && (
                <div className="space-y-4">
                  {serviceIdFromUrl && chosenServiceId === null && !selectedService && (
                    <Alert tone="warning">
                      The service you chose is no longer available. Please pick another one.
                    </Alert>
                  )}
                  <Select
                    id="service"
                    label="Service"
                    required
                    value={selectedService ? serviceId : ''}
                    onChange={handleServiceChange}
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
              )}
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
                hint="Times are shown in India Standard Time (IST)."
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
                  selectedSlotId={selectedSlotId}
                  onSelect={(slotId) => {
                    setSelectedSlotId(slotId)
                    setBookingError('')
                  }}
                />
              )}
            </BookingStep>
          </div>

          <Card as="aside" aria-labelledby="summary-title" className="lg:sticky lg:top-24">
            <h2 id="summary-title" className="text-lg font-semibold text-stone-900">
              Booking summary
            </h2>
            <div className="mt-4">
              <BookingSummary
                serviceName={selectedService?.name}
                durationMinutes={selectedService?.durationMinutes}
                price={selectedService?.price}
                startAt={selectedSlot?.startAt}
                dateKey={dateKey}
              />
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
