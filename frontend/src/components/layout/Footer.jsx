import { Link } from 'react-router'
import { Mail, MapPin, Phone } from 'lucide-react'
import Logo from './Logo.jsx'
import { getAccountLinks, navLinks } from './navLinks.js'
import { useAuth } from '../../hooks/useAuth.js'
import { openingHours, salonInfo } from '../../data/salonInfo.js'

const LINK_CLASSES =
  'rounded-md hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'

function Footer() {
  const year = new Date().getFullYear()
  const { user } = useAuth()

  return (
    <footer className="border-t border-stone-200 bg-white py-12 text-sm text-stone-500">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs leading-relaxed">{salonInfo.tagline}</p>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-stone-900">Explore</h2>
          <ul className="mt-4 space-y-2">
            {[...navLinks, ...getAccountLinks(user)].map((link) => (
              <li key={link.to}>
                <Link to={link.to} className={LINK_CLASSES}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-stone-900">
            Opening hours ({salonInfo.timezoneLabel})
          </h2>
          <ul className="mt-4 space-y-2">
            {openingHours.map((row) => (
              <li key={row.days}>
                <span className="text-stone-700">{row.days}:</span> {row.hours}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-stone-900">Contact</h2>
          <ul className="mt-4 space-y-3">
            <li className="flex gap-2">
              <MapPin className="size-4 shrink-0 translate-y-0.5" aria-hidden="true" />
              <span>{salonInfo.address}</span>
            </li>
            <li className="flex gap-2">
              <Phone className="size-4 shrink-0 translate-y-0.5" aria-hidden="true" />
              <a href={`tel:${salonInfo.phoneLink}`} className={LINK_CLASSES}>
                {salonInfo.phoneDisplay}
              </a>
            </li>
            <li className="flex gap-2">
              <Mail className="size-4 shrink-0 translate-y-0.5" aria-hidden="true" />
              <a href={`mailto:${salonInfo.email}`} className={LINK_CLASSES}>
                {salonInfo.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-12 flex w-full max-w-6xl flex-col gap-2 border-t border-stone-200 px-4 pt-6 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
        <p>© {year} {salonInfo.name}. All rights reserved.</p>
        <p>
          Photos from{' '}
          <a
            href="https://unsplash.com"
            target="_blank"
            rel="noreferrer"
            className={`underline underline-offset-4 ${LINK_CLASSES}`}
          >
            Unsplash
          </a>
        </p>
      </div>
    </footer>
  )
}

export default Footer
