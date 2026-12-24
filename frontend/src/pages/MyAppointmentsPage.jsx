import { useEffect, useState } from 'react'
import { CalendarDays, CalendarPlus, History } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader.jsx'
import Container from '../components/ui/Container.jsx'
import Tabs from '../components/ui/Tabs.jsx'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import ButtonLink from '../components/ui/ButtonLink.jsx'
import Modal from '../components/ui/Modal.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import LoadingState from '../components/ui/LoadingState.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import AppointmentCard from '../components/appointments/AppointmentCard.jsx'
import { formatDateIST, formatTimeIST } from '../utils/format.js'
import { cancelMyAppointment, fetchMyAppointments } from '../mocks/mockAppointments.js'

const TABS = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'previous', label: 'Previous' },
]

// Upcoming = still booked and in the future. Everything else is "previous".
function splitAppointments(list) {
  const now = Date.now()
  const isUpcoming = (item) => item.status === 'booked' && new Date(item.startAt).getTime() > now

  return {
    upcoming: list.filter(isUpcoming).sort((a, b) => a.startAt.localeCompare(b.startAt)),
    previous: list.filter((item) => !isUpcoming(item)).sort((a, b) => b.startAt.localeCompare(a.startAt)),
  }
}

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState({ upcoming: [], previous: [] })
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [reloadCount, setReloadCount] = useState(0)
  const [activeTab, setActiveTab] = useState('upcoming')
  const [appointmentToCancel, setAppointmentToCancel] = useState(null)
  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelError, setCancelError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Load appointments on first visit and whenever "Try again" is clicked.
  useEffect(() => {
    let isCurrent = true
    fetchMyAppointments()
      .then((list) => {
        if (!isCurrent) return
        setAppointments(splitAppointments(list))
        setStatus('ready')
      })
      .catch(() => {
        if (isCurrent) setStatus('error')
      })
    return () => {
      isCurrent = false
    }
  }, [reloadCount])

  function handleRetry() {
    setStatus('loading')
    setReloadCount((count) => count + 1)
  }

  function openCancelDialog(appointment) {
    setCancelError('')
    setSuccessMessage('')
    setAppointmentToCancel(appointment)
  }

  function closeCancelDialog() {
    if (!isCancelling) setAppointmentToCancel(null)
  }

  async function confirmCancel() {
    setIsCancelling(true)
    setCancelError('')
    try {
      const updated = await cancelMyAppointment(appointmentToCancel.id)
      const allAppointments = [...appointments.upcoming, ...appointments.previous].map((item) =>
        item.id === updated.id ? updated : item,
      )
      setAppointments(splitAppointments(allAppointments))
      setSuccessMessage(`Your ${updated.serviceName} appointment has been cancelled.`)
      setAppointmentToCancel(null)
    } catch (error) {
      setCancelError(error.message)
    } finally {
      setIsCancelling(false)
    }
  }

  const visibleAppointments = appointments[activeTab]

  return (
    <>
      <title>My appointments — BookEase</title>
      <PageHeader
        eyebrow="Your bookings"
        title="My appointments"
        description="See your upcoming visits, look back at previous ones and cancel if your plans change."
      />

      <Container className="pb-16 sm:pb-24">
        <Alert tone="info" title="Preview mode" className="mb-8">
          These appointments are sample data. Changes are kept only until you reload the page.
        </Alert>

        {successMessage && (
          <Alert tone="success" className="mb-6">
            {successMessage}
          </Alert>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <Tabs
            idPrefix="appointments"
            label="Appointments"
            tabs={TABS.map((tab) => ({ ...tab, label: `${tab.label} (${appointments[tab.id].length})` }))}
            activeTab={activeTab}
            onChange={setActiveTab}
          />
          <ButtonLink to="/book" variant="secondary">
            <CalendarPlus className="size-4" aria-hidden="true" />
            New booking
          </ButtonLink>
        </div>

        <div
          role="tabpanel"
          id={`appointments-panel-${activeTab}`}
          aria-labelledby={`appointments-tab-${activeTab}`}
          className="mt-6"
        >
          {status === 'loading' && <LoadingState message="Loading your appointments…" />}
          {status === 'error' && (
            <ErrorMessage message="We couldn’t load your appointments." onRetry={handleRetry} />
          )}
          {status === 'ready' && visibleAppointments.length === 0 && (
            <EmptyState
              icon={activeTab === 'upcoming' ? CalendarDays : History}
              title={activeTab === 'upcoming' ? 'No upcoming appointments' : 'No previous appointments'}
              description={
                activeTab === 'upcoming'
                  ? 'When you book a service, it will appear here.'
                  : 'Completed and cancelled appointments will appear here.'
              }
              action={activeTab === 'upcoming' && <ButtonLink to="/book">Book an appointment</ButtonLink>}
            />
          )}
          {status === 'ready' && visibleAppointments.length > 0 && (
            <ul className="space-y-4">
              {visibleAppointments.map((appointment) => (
                <li key={appointment.id}>
                  <AppointmentCard
                    appointment={appointment}
                    canCancel={activeTab === 'upcoming'}
                    onCancel={openCancelDialog}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>

      <Modal
        isOpen={Boolean(appointmentToCancel)}
        onClose={closeCancelDialog}
        title="Cancel this appointment?"
        footer={
          <>
            <Button variant="secondary" onClick={closeCancelDialog} disabled={isCancelling}>
              Keep appointment
            </Button>
            <Button variant="danger" onClick={confirmCancel} loading={isCancelling}>
              {isCancelling ? 'Cancelling…' : 'Yes, cancel'}
            </Button>
          </>
        }
      >
        {appointmentToCancel && (
          <p>
            Your <strong className="text-stone-900">{appointmentToCancel.serviceName}</strong>{' '}
            appointment on {formatDateIST(appointmentToCancel.startAt)} at{' '}
            {formatTimeIST(appointmentToCancel.startAt)} IST will be cancelled and the slot will be
            released for other guests.
          </p>
        )}
        {cancelError && (
          <div className="mt-4">
            <ErrorMessage title="Could not cancel" message={cancelError} />
          </div>
        )}
      </Modal>
    </>
  )
}

export default MyAppointmentsPage
