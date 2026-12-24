import { LoaderCircle } from 'lucide-react'

// Decorative spinning icon. Pair it with visible text such as "Loading…".
function Spinner({ className = 'size-6 text-brand-600' }) {
  return (
    <LoaderCircle
      className={`animate-spin motion-reduce:animate-none ${className}`}
      aria-hidden="true"
    />
  )
}

export default Spinner
