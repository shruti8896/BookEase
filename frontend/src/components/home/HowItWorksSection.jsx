import { CalendarDays, CircleCheck, Scissors, Sparkles } from 'lucide-react'
import Container from '../ui/Container.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'

const steps = [
  {
    icon: Scissors,
    title: 'Choose a service',
    text: 'Browse our menu with prices and pick the treatment you want.',
  },
  {
    icon: CalendarDays,
    title: 'Pick a date and time',
    text: 'See the 30-minute slots that are still free and choose one.',
  },
  {
    icon: CircleCheck,
    title: 'Confirm your booking',
    text: 'Review the summary and confirm. The slot is reserved only for you.',
  },
  {
    icon: Sparkles,
    title: 'Visit and relax',
    text: 'Arrive a few minutes early and enjoy your appointment.',
  },
]

function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-title"
      className="scroll-mt-16 bg-white py-16 sm:py-24"
    >
      <Container>
        <SectionHeading
          id="how-it-works-title"
          eyebrow="How it works"
          title="Book your appointment in four easy steps"
        />
        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <li
              key={title}
              className="rounded-2xl border border-stone-200 bg-stone-50 p-6"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-12 items-center justify-center rounded-full bg-brand-50">
                  <Icon className="size-6 text-brand-600" aria-hidden="true" />
                </span>
                <span className="font-display text-3xl font-semibold text-brand-200" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>
              <h3 className="mt-6 text-lg font-semibold text-stone-900">
                <span className="sr-only">Step {index + 1}: </span>
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}

export default HowItWorksSection
