import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import Container from '../ui/Container.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import ButtonLink from '../ui/ButtonLink.jsx'
import { openingHours, salonInfo } from '../../data/salonInfo.js'

const LINK_CLASSES =
  'text-brand-700 underline-offset-4 hover:text-brand-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-sm'

function VisitUsSection() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-16 py-16 sm:py-24">
      <Container>
        <SectionHeading
          id="contact-title"
          eyebrow="Visit us"
          title="Opening hours and contact"
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-stone-900">
              <Clock className="size-5 text-brand-600" aria-hidden="true" />
              Opening hours
            </h3>
            <dl className="mt-6 divide-y divide-stone-200">
              {openingHours.map((row) => (
                <div key={row.days} className="flex justify-between gap-4 py-3 text-sm">
                  <dt className="text-stone-600">{row.days}</dt>
                  <dd className="font-medium text-stone-900">{row.hours}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-stone-500">
              All times are Indian Standard Time ({salonInfo.timezoneLabel}).
            </p>
          </div>

          <div className="flex flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            <h3 className="text-lg font-semibold text-stone-900">Get in touch</h3>
            <ul className="mt-6 space-y-5 text-sm">
              <li className="flex gap-3">
                <MapPin className="size-5 shrink-0 text-brand-600" aria-hidden="true" />
                <div>
                  <p className="font-medium text-stone-900">Address</p>
                  <p className="mt-1 text-stone-600">{salonInfo.address}</p>
                </div>
              </li>
              <li className="flex gap-3">
                <Phone className="size-5 shrink-0 text-brand-600" aria-hidden="true" />
                <div>
                  <p className="font-medium text-stone-900">Phone</p>
                  <a href={`tel:${salonInfo.phoneLink}`} className={`mt-1 inline-block ${LINK_CLASSES}`}>
                    {salonInfo.phoneDisplay}
                  </a>
                </div>
              </li>
              <li className="flex gap-3">
                <Mail className="size-5 shrink-0 text-brand-600" aria-hidden="true" />
                <div>
                  <p className="font-medium text-stone-900">Email</p>
                  <a href={`mailto:${salonInfo.email}`} className={`mt-1 inline-block ${LINK_CLASSES}`}>
                    {salonInfo.email}
                  </a>
                </div>
              </li>
            </ul>
            <div className="mt-auto pt-8">
              <ButtonLink to="/book" className="w-full sm:w-auto">
                Book an appointment
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

export default VisitUsSection
