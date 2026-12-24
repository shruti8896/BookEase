import { useState } from 'react'
import { Plus } from 'lucide-react'
import Alert from '../ui/Alert.jsx'
import Button from '../ui/Button.jsx'
import Card from '../ui/Card.jsx'
import Input from '../ui/Input.jsx'
import Select from '../ui/Select.jsx'
import { createAdminSlots } from '../../api/adminApi.js'
import { getErrorMessage, getFieldErrors } from '../../api/errors.js'
import { todayDateKeyIST } from '../../utils/dates.js'

// "00:00", "00:30", … "23:30" — slots always start on the hour or half hour.
const HALF_HOURS = Array.from({ length: 48 }, (_, index) => {
  const hours = String(Math.floor(index / 2)).padStart(2, '0')
  return `${hours}:${index % 2 === 0 ? '00' : '30'}`
})

function formatTimeLabel(time) {
  const [hours, minutes] = time.split(':').map(Number)
  const suffix = hours < 12 ? 'AM' : 'PM'
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${suffix}`
}

// Creates one 30-minute slot (no end time) or every 30-minute slot from start to end.
function CreateSlotsForm({ initialDate, onCreated }) {
  const [values, setValues] = useState({ date: initialDate, startTime: '10:00', endTime: '18:00' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState(null) // { tone, text }
  const [isSaving, setIsSaving] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSaving) return

    const clientErrors = {}
    if (!values.date) clientErrors.date = 'Choose a date'
    if (values.endTime && values.endTime <= values.startTime) clientErrors.endTime = 'End time must be after the start time'
    setErrors(clientErrors)
    setMessage(null)
    if (Object.keys(clientErrors).length > 0) return

    setIsSaving(true)
    try {
      const result = await createAdminSlots(values)
      const skipped = result.skippedCount > 0 ? ` (${result.skippedCount} already existed)` : ''
      setMessage({
        tone: 'success',
        text: `Created ${result.createdCount} slot${result.createdCount === 1 ? '' : 's'}${skipped}.`,
      })
      onCreated(values.date)
    } catch (saveError) {
      // e.g. 409 "These slots already exist" / overlaps, 422 "Slots can only be created in the future"
      setErrors(getFieldErrors(saveError))
      setMessage({ tone: 'error', text: getErrorMessage(saveError) })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card as="section" aria-labelledby="create-slots-heading">
      <h2 id="create-slots-heading" className="font-display text-xl font-semibold text-stone-900">
        Add slots
      </h2>
      <p className="mt-1 text-sm text-stone-600">
        Each slot is 30 minutes. Leave the end time empty to add a single slot.
      </p>

      <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-4">
        <Input
          id="slot-date"
          name="date"
          label="Date"
          type="date"
          required
          min={todayDateKeyIST()}
          value={values.date}
          onChange={handleChange}
          error={errors.date}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select id="slot-start" name="startTime" label="From" required value={values.startTime} onChange={handleChange} error={errors.startTime}>
            {HALF_HOURS.map((time) => (
              <option key={time} value={time}>
                {formatTimeLabel(time)}
              </option>
            ))}
          </Select>
          <Select id="slot-end" name="endTime" label="Until" value={values.endTime} onChange={handleChange} error={errors.endTime}>
            <option value="">Single slot</option>
            {HALF_HOURS.slice(1).map((time) => (
              <option key={time} value={time}>
                {formatTimeLabel(time)}
              </option>
            ))}
          </Select>
        </div>

        {message && <Alert tone={message.tone}>{message.text}</Alert>}

        <Button type="submit" loading={isSaving} className="w-full sm:w-auto">
          {!isSaving && <Plus className="size-4" aria-hidden="true" />}
          {isSaving ? 'Adding…' : 'Add slots'}
        </Button>
      </form>
    </Card>
  )
}

export default CreateSlotsForm
