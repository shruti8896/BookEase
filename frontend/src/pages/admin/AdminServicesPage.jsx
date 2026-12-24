import { useCallback, useState } from 'react'
import { Pencil, Plus, Scissors } from 'lucide-react'
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx'
import ServiceFormModal from '../../components/admin/ServiceFormModal.jsx'
import Alert from '../../components/ui/Alert.jsx'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import ImageWithFallback from '../../components/ui/ImageWithFallback.jsx'
import LoadingState from '../../components/ui/LoadingState.jsx'
import Tabs from '../../components/ui/Tabs.jsx'
import { fetchAdminServices, updateAdminService } from '../../api/adminApi.js'
import { getErrorMessage } from '../../api/errors.js'
import { useAdminData } from '../../hooks/useAdminData.js'
import { formatINR } from '../../utils/format.js'

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'inactive', label: 'Inactive' },
]

function AdminServicesPage() {
  const [filter, setFilter] = useState('all')
  // undefined = form closed, null = adding a new service, object = editing that service
  const [formService, setFormService] = useState(undefined)
  const [togglingId, setTogglingId] = useState(null)
  const [message, setMessage] = useState(null) // { tone, text }

  const load = useCallback(() => fetchAdminServices(filter), [filter])
  const { data: services, error, isLoading, reload } = useAdminData(load)

  function openForm(service) {
    setMessage(null)
    setFormService(service)
  }

  function handleSaved(saved, isEdit) {
    setFormService(undefined)
    setMessage({ tone: 'success', text: isEdit ? `“${saved.name}” was updated.` : `“${saved.name}” was added.` })
    reload()
  }

  // Services are never deleted: old appointments still point to them. Deactivated
  // services are hidden from customers and cannot be booked.
  async function toggleActive(service) {
    setTogglingId(service.id)
    setMessage(null)
    try {
      const saved = await updateAdminService(service.id, { isActive: !service.isActive })
      setMessage({
        tone: 'success',
        text: saved.isActive ? `“${saved.name}” is active again.` : `“${saved.name}” is now hidden from customers.`,
      })
    } catch (saveError) {
      setMessage({ tone: 'error', text: getErrorMessage(saveError) })
    } finally {
      setTogglingId(null)
      reload()
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Services"
        description="Inactive services are hidden from customers. Existing bookings keep their details."
        actions={
          <Button onClick={() => openForm(null)}>
            <Plus className="size-4" aria-hidden="true" />
            Add service
          </Button>
        }
      />

      <div className="mb-6">
        <Tabs idPrefix="services" label="Filter services" tabs={FILTER_TABS} activeTab={filter} onChange={setFilter} />
      </div>

      {message && (
        <Alert tone={message.tone} className="mb-6">
          {message.text}
        </Alert>
      )}

      <div role="tabpanel" id={`services-panel-${filter}`} aria-labelledby={`services-tab-${filter}`}>
        {isLoading && <LoadingState message="Loading services…" />}
        {error && <ErrorMessage message={getErrorMessage(error)} onRetry={reload} />}

        {!isLoading && services && services.length === 0 && (
          <EmptyState
            icon={Scissors}
            title="No services here"
            description={filter === 'all' ? 'Add your first service to start taking bookings.' : `No ${filter} services.`}
          />
        )}

        {!isLoading && services && services.length > 0 && (
          <ul className="grid gap-4 md:grid-cols-2">
            {services.map((service) => (
              <li key={service.id} className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                <ImageWithFallback
                  src={service.imageUrl}
                  alt=""
                  className="size-20 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-stone-900">{service.name}</h2>
                    <Badge tone={service.isActive ? 'success' : 'neutral'}>
                      {service.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-stone-600">{service.description}</p>
                  <p className="mt-1 text-sm font-medium text-stone-900">
                    {formatINR(service.price)} · {service.durationMinutes} min
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button size="sm" variant="secondary" onClick={() => openForm(service)}>
                      <Pencil className="size-4" aria-hidden="true" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant={service.isActive ? 'ghost' : 'secondary'}
                      onClick={() => toggleActive(service)}
                      loading={togglingId === service.id}
                      disabled={togglingId !== null && togglingId !== service.id}
                    >
                      {service.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {formService !== undefined && (
        <ServiceFormModal service={formService} onSaved={handleSaved} onClose={() => setFormService(undefined)} />
      )}
    </>
  )
}

export default AdminServicesPage
