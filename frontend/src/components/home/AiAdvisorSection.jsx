import { CircleCheck, MessageSquareText, Sparkles } from 'lucide-react'
import Container from '../ui/Container.jsx'
import Badge from '../ui/Badge.jsx'
import ButtonLink from '../ui/ButtonLink.jsx'
import ImageWithFallback from '../ui/ImageWithFallback.jsx'
import { siteImages } from '../../data/salonInfo.js'

const benefits = [
  'Up to three suggestions from our real service menu',
  'Combined price stays within the budget you set',
  'A short explanation for every suggestion',
  'You stay in control — nothing is booked automatically',
]

function AiAdvisorSection() {
  return (
    <section id="ai-advisor" aria-labelledby="ai-advisor-title" className="scroll-mt-16 py-16 sm:py-24">
      <Container>
        <div className="grid items-center gap-12 overflow-hidden rounded-2xl bg-brand-50 p-6 sm:p-10 lg:grid-cols-2 lg:p-12">
          <div>
            <Badge tone="accent">
              <Sparkles className="size-3.5" aria-hidden="true" />
              AI Beauty Advisor
            </Badge>
            <h2
              id="ai-advisor-title"
              className="mt-4 font-display text-2xl font-semibold text-stone-900 sm:text-3xl"
            >
              Not sure what to book? Just describe it.
            </h2>
            <p className="mt-4 max-w-prose leading-relaxed text-stone-600">
              Tell our AI Beauty Advisor about the occasion, what you would like and your total
              budget. It suggests services from our menu that fit — then you book the ones you like.
            </p>

            <ul className="mt-6 space-y-3">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex gap-3 text-sm text-stone-700">
                  <CircleCheck className="size-5 shrink-0 text-brand-600" aria-hidden="true" />
                  {benefit}
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <ButtonLink to="/advisor">
                <Sparkles className="size-4" aria-hidden="true" />
                Try the AI advisor
              </ButtonLink>
            </div>
          </div>

          <div className="relative">
            <ImageWithFallback
              src={siteImages.advisor.src}
              alt={siteImages.advisor.alt}
              loading="lazy"
              decoding="async"
              width="900"
              height="675"
              className="aspect-4/3 w-full rounded-2xl"
            />
            <figure className="relative -mt-16 mx-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-lg sm:mx-8">
              <figcaption className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-stone-500">
                <MessageSquareText className="size-4" aria-hidden="true" />
                Example request
              </figcaption>
              <p className="mt-2 text-sm leading-relaxed text-stone-700">
                “I have a wedding reception on Saturday and my hair feels frizzy. I’d like to look
                fresh. My budget is ₹2,500.”
              </p>
            </figure>
          </div>
        </div>
      </Container>
    </section>
  )
}

export default AiAdvisorSection
