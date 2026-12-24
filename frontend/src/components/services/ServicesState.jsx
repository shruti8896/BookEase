import { Scissors } from 'lucide-react'
import LoadingState from '../ui/LoadingState.jsx'
import ErrorMessage from '../ui/ErrorMessage.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import ServiceGrid from './ServiceGrid.jsx'

// Shows the service grid, or a loading / error / empty message, for a useServices() result.
function ServicesState({ services, status, onRetry, headingLevel }) {
  if (status === 'loading') return <LoadingState message="Loading services…" />
  if (status === 'error') {
    return <ErrorMessage message="We couldn’t load the services right now." onRetry={onRetry} />
  }
  if (services.length === 0) {
    return (
      <EmptyState
        icon={Scissors}
        title="No services available yet"
        description="Please check back soon."
      />
    )
  }
  return <ServiceGrid services={services} headingLevel={headingLevel} />
}

export default ServicesState
