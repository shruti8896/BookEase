import { ArrowRight, CalendarDays, Clock, IndianRupee, Sparkles } from 'lucide-react'
import ButtonLink from '../ui/ButtonLink.jsx'
import ImageWithFallback from '../ui/ImageWithFallback.jsx'
import { siteImages } from '../../data/salonInfo.js'

const highlights = [
  { icon: Clock, text: '30-minute appointments' },
  { icon: IndianRupee, text: 'Clear prices in INR' },
  { icon: Sparkles, text: 'AI beauty advisor' },
]

function HeroSection() {
  return (
    <section aria-labelledby="hero-title" className="bg-linear-to-b from-brand-50 to-stone-50">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-sm font-medium text-brand-700 shadow-sm ring-1 ring-brand-100">
            <CalendarDays className="size-4" aria-hidden="true" />
            Online booking is open
          </p>
          <h1
            id="hero-title"
            className="mt-6 font-display text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl lg:text-6xl"
          >
            Your time to <span className="text-brand-700">look and feel</span> your best.
          </h1>
          <p className="mt-6 max-w-prose text-lg leading-relaxed text-stone-600">
            Choose a service, pick a time that suits you and confirm your salon appointment in
            a few clicks — no phone calls needed.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/book" size="lg">
              Book an appointment
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink to="/services" size="lg" variant="secondary">
              Explore services
            </ButtonLink>
          </div>

          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-stone-600">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="inline-flex items-center gap-2">
                <Icon className="size-4 text-brand-600" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <ImageWithFallback
            src={siteImages.hero.src}
            alt={siteImages.hero.alt}
            width="1200"
            height="900"
            fetchPriority="high"
            className="aspect-4/3 w-full rounded-2xl shadow-lg"
          />
          <div className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-lg sm:left-6">
            <span className="flex size-10 items-center justify-center rounded-full bg-brand-50">
              <Clock className="size-5 text-brand-600" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-stone-900">Every slot is 30 minutes</p>
              <p className="text-sm text-stone-500">One booking per slot — it’s all yours</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
