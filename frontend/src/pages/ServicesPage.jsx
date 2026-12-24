import { Clock, IndianRupee, Sparkles } from 'lucide-react'
import Container from '../components/ui/Container.jsx'
import SectionHeading from '../components/ui/SectionHeading.jsx'
import ButtonLink from '../components/ui/ButtonLink.jsx'
import ServicesState from '../components/services/ServicesState.jsx'
import { useServices } from '../hooks/useServices.js'
import { SLOT_MINUTES } from '../utils/dates.js'

function ServicesPage() {
  const { services, status, reload } = useServices()

  return (
    <>
      <title>Services — BookEase</title>

      <section aria-labelledby="services-title" className="bg-linear-to-b from-brand-50 to-stone-50">
        <Container className="py-12 sm:py-16">
          <SectionHeading
            as="h1"
            id="services-title"
            eyebrow="Our menu"
            title="Salon services"
            description="Choose from hair, skin, nail and massage treatments. Pick a service and book a time that suits you."
          />
          <ul className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-stone-600">
            <li className="inline-flex items-center gap-2">
              <Clock className="size-4 text-brand-600" aria-hidden="true" />
              Every appointment is {SLOT_MINUTES} minutes
            </li>
            <li className="inline-flex items-center gap-2">
              <IndianRupee className="size-4 text-brand-600" aria-hidden="true" />
              Prices shown in Indian rupees
            </li>
          </ul>
        </Container>
      </section>

      <section aria-label="All services" className="py-12 sm:py-16">
        <Container>
          <ServicesState services={services} status={status} onRetry={reload} headingLevel="h2" />
        </Container>
      </section>

      <section aria-labelledby="services-advisor-title" className="pb-16 sm:pb-24">
        <Container>
          <div className="flex flex-col items-start gap-6 rounded-2xl bg-brand-50 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div>
              <h2
                id="services-advisor-title"
                className="font-display text-2xl font-semibold text-stone-900"
              >
                Can’t decide?
              </h2>
              <p className="mt-2 max-w-prose text-stone-600">
                Describe your occasion and budget, and our AI Beauty Advisor will suggest services
                that fit.
              </p>
            </div>
            <ButtonLink to="/advisor" className="shrink-0">
              <Sparkles className="size-4" aria-hidden="true" />
              Ask the AI advisor
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  )
}

export default ServicesPage
