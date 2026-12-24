import { useState } from 'react'
import Modal from '../ui/Modal.jsx'
import Button from '../ui/Button.jsx'
import Input from '../ui/Input.jsx'
import Textarea from '../ui/Textarea.jsx'
import Alert from '../ui/Alert.jsx'
import { createAdminService, updateAdminService } from '../../api/adminApi.js'
import { getErrorMessage, getFieldErrors } from '../../api/errors.js'

// Same limits as backend/schemas/adminSchemas.js — the backend checks again.
function validate(values) {
  const errors = {}
  const name = values.name.trim()
  const description = values.description.trim()
  const imageUrl = values.imageUrl.trim()
  const price = Number(values.price)

  if (name.length < 2 || name.length > 80) errors.name = 'Name must be 2–80 characters'
  if (description.length < 5 || description.length > 500) errors.description = 'Description must be 5–500 characters'
  if (values.price === '' || !Number.isInteger(price) || price < 0 || price > 100000) {
    errors.price = 'Price must be a whole number of rupees from 0 to 100000'
  }
  if (imageUrl && !imageUrl.startsWith('https://')) errors.imageUrl = 'Image link must start with https://'
  return errors
}

// Add a service (service = null) or edit one. The parent mounts this only while it is open,
// so the form starts fresh every time.
function ServiceFormModal({ service, onSaved, onClose }) {
  const isEdit = Boolean(service)
  const [values, setValues] = useState({
    name: service?.name ?? '',
    description: service?.description ?? '',
    price: service ? String(service.price) : '',
    imageUrl: service?.imageUrl ?? '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSaving) return

    const clientErrors = validate(values)
    setErrors(clientErrors)
    setFormError('')
    if (Object.keys(clientErrors).length > 0) return

    const body = {
      name: values.name.trim(),
      description: values.description.trim(),
      price: Number(values.price),
      imageUrl: values.imageUrl.trim(),
    }

    setIsSaving(true)
    try {
      const saved = isEdit ? await updateAdminService(service.id, body) : await createAdminService(body)
      onSaved(saved, isEdit)
    } catch (saveError) {
      setErrors(getFieldErrors(saveError))
      setFormError(getErrorMessage(saveError))
      setIsSaving(false)
    }
  }

  return (
    <Modal
      isOpen
      onClose={isSaving ? () => {} : onClose}
      title={isEdit ? 'Edit service' : 'Add a service'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" form="service-form" loading={isSaving}>
            {isEdit ? 'Save changes' : 'Add service'}
          </Button>
        </>
      }
    >
      <form id="service-form" noValidate onSubmit={handleSubmit} className="space-y-4">
        {formError && <Alert tone="error">{formError}</Alert>}
        <Input id="service-name" name="name" label="Name" required value={values.name} onChange={handleChange} error={errors.name} maxLength={80} />
        <Textarea
          id="service-description"
          name="description"
          label="Description"
          required
          rows={3}
          value={values.description}
          onChange={handleChange}
          error={errors.description}
          maxLength={500}
        />
        <Input
          id="service-price"
          name="price"
          label="Price (₹)"
          required
          type="number"
          inputMode="numeric"
          min={0}
          max={100000}
          step={1}
          value={values.price}
          onChange={handleChange}
          error={errors.price}
        />
        <Input
          id="service-image"
          name="imageUrl"
          label="Image link"
          type="url"
          hint="Optional. An https:// link to a photo."
          value={values.imageUrl}
          onChange={handleChange}
          error={errors.imageUrl}
        />
        <p className="text-xs text-stone-500">Every service lasts 30 minutes.</p>
      </form>
    </Modal>
  )
}

export default ServiceFormModal
