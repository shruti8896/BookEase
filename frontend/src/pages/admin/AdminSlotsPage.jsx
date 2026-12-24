import { useCallback, useState } from 'react'
import { CalendarClock, ChevronLeft, ChevronRight } from 'lucide-react'
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx'
import CreateSlotsForm from '../../components/admin/CreateSlotsForm.jsx'
import SlotList from '../../components/admin/SlotList.jsx'
import Alert from '../../components/ui/Alert.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Input from '../../components/ui/Input.jsx'
import LoadingState from '../../components/ui/LoadingState.jsx'
import { fetchAdminSlots, updateAdminSlot } from '../../api/adminApi.js'
import { getErrorMessage } from '../../api/errors.js'
import { useAdminData } from '../../hooks/useAdminData.js'
import { addDaysToDateKey, todayDateKeyIST } from '../../utils/dates.js'
import { formatDateKey } from '../../utils/format.js'

function AdminSlotsPage() {
  const [date, setDate] = useState(todayDateKeyIST)
  const [togglingId, setTogglingId] = useState(null)
  const [message, setMessage] = useState(null) // { tone, text }

  const load = useCallback(() => fetchAdminSlots(date), [date])
  const { data, error, isLoading, reload } = useAdminData(load)

  function changeDate(newDate) {
    if (!newDate) return
    setMessage(null)
    setDate(newDate)
  }

  // After creating slots, show the day they were created on.
  function handleCreated(createdDate) {
    if (createdDate === date) reload()
    else setDate(createdDate)
  }

  async function toggleSlot(slot) {
    setTogglingId(slot.id)
    setMessage(null)
    try {
      const saved = await updateAdminSlot(slot.id, !slot.isActive)
      setMessage({ tone: 'success', text: saved.isActive ? 'Slot turned on.' : 'Slot turned off. Customers cannot book it.' })
    } catch (saveError) {
      // e.g. 409 "This slot has a booking…" when a customer booked it a moment ago
      setMessage({ tone: 'error', text: getErrorMessage(saveError) })
    } finally {
      setTogglingId(null)
      reload()
    }
  }

  const slots = data?.slots ?? []
  const availableCount = slots.filter((slot) => slot.isActive && !slot.isPast && !slot.booking).length
  const bookedCount = slots.filter((slot) => slot.booking).length

  return (
    <>
      <AdminPageHeader title="Availability" description="30-minute slots customers can book. Times are salon time (IST)." />

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
        <Card as="section" aria-labelledby="slots-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="slots-heading" className="font-display text-xl font-semibold text-stone-900">
                {formatDateKey(date)}
              </h2>
              {data && (
                <p className="text-sm text-stone-600">
                  {availableCount} available · {bookedCount} booked · {slots.length} total
                </p>
              )}
            </div>
            <div className="flex items-end gap-2">
              <Button variant="secondary" size="sm" aria-label="Previous day" onClick={() => changeDate(addDaysToDateKey(date, -1))}>
                <ChevronLeft className="size-4" aria-hidden="true" />
              </Button>
              <Input
                id="slots-date"
                label="Show date"
                type="date"
                value={date}
                onChange={(event) => changeDate(event.target.value)}
              />
              <Button variant="secondary" size="sm" aria-label="Next day" onClick={() => changeDate(addDaysToDateKey(date, 1))}>
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {message && <Alert tone={message.tone}>{message.text}</Alert>}
            {isLoading && <LoadingState message="Loading slots…" />}
            {error && <ErrorMessage message={getErrorMessage(error)} onRetry={reload} />}
            {!isLoading && data && slots.length === 0 && (
              <EmptyState icon={CalendarClock} title="No slots on this day" description="Use “Add slots” to open times for booking." />
            )}
            {!isLoading && slots.length > 0 && (
              <SlotList slots={slots} togglingId={togglingId} onToggle={toggleSlot} />
            )}
          </div>
        </Card>

        <CreateSlotsForm initialDate={date} onCreated={handleCreated} />
      </div>
    </>
  )
}

export default AdminSlotsPage
