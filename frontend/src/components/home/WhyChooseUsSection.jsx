import { BadgeIndianRupee, CalendarCheck, Clock, Sparkles } from 'lucide-react'
import Container from '../ui/Container.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'

// Only describe how BookEase works — no invented reviews, ratings or awards.
const reasons = [
  {
    icon: CalendarCheck,
    title: 'Your slot is yours alone',
    text: 'Each time slot can be booked by only one guest, so there is no double booking.',
  },
  {
    icon: BadgeIndianRupee,
    title: 'Prices shown upfront',
    text: 'Every service lists its price in rupees before you book. No surprises.',
  },
  {
    icon: Clock,
    title: 'Simple 30-minute slots',
    text: 'All appointments follow the same easy 30-minute schedule.',
  },
  {
    icon: Sparkles,
    title: 'Help choosing services',
    text: 'Unsure what to pick? The AI Beauty Advisor suggests options within your budget.',
  },
]

function WhyChooseUsSection() {
  return (
    <section aria-labelledby="why-us-title" className="bg-white py-16 sm:py-24">
      <Container>
        <SectionHeading
          id="why-us-title"
          eyebrow="Why choose us"
          title="Booking that respects your time"
          description="We keep things simple and transparent, from the first click to your appointment."
        />
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-2xl border border-stone-200 p-6 shadow-sm">
              <span className="flex size-12 items-center justify-center rounded-full bg-accent-100">
                <Icon className="size-6 text-accent-700" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-stone-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{text}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

export default WhyChooseUsSection
