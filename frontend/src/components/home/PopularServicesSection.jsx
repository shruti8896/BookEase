import { ArrowRight } from 'lucide-react'
import Container from '../ui/Container.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import ButtonLink from '../ui/ButtonLink.jsx'
import ServicesState from '../services/ServicesState.jsx'
import { useServices } from '../../hooks/useServices.js'

const HOMEPAGE_SERVICE_COUNT = 3

function PopularServicesSection() {
  const { services, status, reload } = useServices()

  return (
    <section aria-labelledby="popular-services-title" className="py-16 sm:py-24">
      <Container>
        <SectionHeading
          id="popular-services-title"
          eyebrow="Popular services"
          title="Featured treatments"
          description="A few highlights from our menu. Every appointment is a relaxed 30 minutes with clear, upfront pricing."
        />
        <div className="mt-12">
          <ServicesState
            services={services.slice(0, HOMEPAGE_SERVICE_COUNT)}
            status={status}
            onRetry={reload}
          />
        </div>
        <div className="mt-10 flex justify-center">
          <ButtonLink to="/services" variant="secondary">
            View all services
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        </div>
      </Container>
    </section>
  )
}

export default PopularServicesSection
