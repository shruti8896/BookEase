import { Link } from 'react-router'
import { Flower2 } from 'lucide-react'

function Logo() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
    >
      <Flower2 className="size-6 text-brand-600" aria-hidden="true" />
      <span className="font-display text-2xl font-bold text-brand-700">BookEase</span>
    </Link>
  )
}

export default Logo
