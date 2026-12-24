import { useCallback, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx'
import AppointmentActionModal from '../../components/admin/AppointmentActionModal.jsx'
import AppointmentsTable from '../../components/admin/AppointmentsTable.jsx'
import Alert from '../../components/ui/Alert.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Input from '../../components/ui/Input.jsx'
import LoadingState from '../../components/ui/LoadingState.jsx'
import Select from '../../components/ui/Select.jsx'
import { fetchAdminAppointments, updateAdminAppointmentStatus } from '../../api/adminApi.js'
import { getErrorMessage } from '../../api/errors.js'
import { useAdminData } from '../../hooks/useAdminData.js'

const PAGE_SIZE = 20

function AdminAppointmentsPage() {
  const [date, setDate] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  // { appointment, newStatus } while the confirm dialog is open
  const [pendingAction, setPendingAction] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState(null) // { tone, text }

  const load = useCallback(
    () => fetchAdminAppointments({ date, status, page, limit: PAGE_SIZE }),
    [date, status, page],
  )
  const { data, error, isLoading, reload } = useAdminData(load)

  // Changing a filter always goes back to page 1.
  function changeDate(event) {
    setDate(event.target.value)
    setPage(1)
  }
  function changeStatus(event) {
    setStatus(event.target.value)
    setPage(1)
  }
  function clearFilters() {
    setDate('')
    setStatus('')
    setPage(1)
  }

  function askToChange(appointment, newStatus) {
    setMessage(null)
    setPendingAction({ appointment, newStatus })
  }

  async function confirmChange() {
    const { appointment, newStatus } = pendingAction
    setIsSaving(true)
    try {
      await updateAdminAppointmentStatus(appointment.id, newStatus)
      setMessage({ tone: 'success', text: `Appointment marked as ${newStatus}.` })
    } catch (saveError) {
      // e.g. 409 "An appointment can only be completed after it has ended", or someone else changed it.
      setMessage({ tone: 'error', text: getErrorMessage(saveError) })
    } finally {
      setIsSaving(false)
      setPendingAction(null)
      reload() // always show the latest state from the server
    }
  }

  const hasFilters = date !== '' || status !== ''

  return (
    <>
      <AdminPageHeader title="Appointments" description="All bookings. Times are salon time (IST)." />

      <Card className="mb-6">
        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Input id="filter-date" label="Date" type="date" value={date} onChange={changeDate} />
          <Select id="filter-status" label="Status" value={status} onChange={changeStatus}>
            <option value="">All statuses</option>
            <option value="booked">Booked</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </Select>
          <Button variant="secondary" onClick={clearFilters} disabled={!hasFilters}>
            Clear filters
          </Button>
        </div>
      </Card>

      {message && (
        <Alert tone={message.tone} className="mb-6">
          {message.text}
        </Alert>
      )}

      {isLoading && <LoadingState message="Loading appointments…" />}
      {error && <ErrorMessage message={getErrorMessage(error)} onRetry={reload} />}

      {!isLoading && data && data.appointments.length === 0 && (
        <EmptyState
          icon={CalendarDays}
          title="No appointments found"
          description={hasFilters ? 'Try a different date or status.' : 'Bookings will appear here.'}
        />
      )}

      {!isLoading && data && data.appointments.length > 0 && (
        <>
          <AppointmentsTable appointments={data.appointments} onAction={askToChange} />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-stone-600">
            <p>
              Page {data.page} of {data.totalPages} · {data.total} appointment{data.total === 1 ? '' : 's'}
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1}>
                <ChevronLeft className="size-4" aria-hidden="true" />
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPage(page + 1)}
                disabled={page >= data.totalPages}
              >
                Next
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </>
      )}

      <AppointmentActionModal
        action={pendingAction}
        isSaving={isSaving}
        onConfirm={confirmChange}
        onClose={() => setPendingAction(null)}
      />
    </>
  )
}

export default AdminAppointmentsPage
