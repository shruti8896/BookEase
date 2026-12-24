import { ArrowRight } from 'lucide-react'
import Container from '../ui/Container.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import ButtonLink from '../ui/ButtonLink.jsx'
import ServiceGrid from '../services/ServiceGrid.jsx'
import { popularServices } from '../../data/services.js'

function PopularServicesSection() {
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
          <ServiceGrid services={popularServices} />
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
