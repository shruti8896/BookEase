import { useState } from 'react'
import { ImageOff } from 'lucide-react'

// Shows an image; if it fails to load (offline, broken link), shows a soft placeholder instead.
function ImageWithFallback({ src, alt, className = '', ...rest }) {
  const [hasError, setHasError] = useState(false)

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-linear-to-br from-brand-50 to-accent-100 ${className}`}
      >
        <ImageOff className="size-10 text-brand-300" aria-hidden="true" />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className={`object-cover ${className}`}
      onError={() => setHasError(true)}
      {...rest}
    />
  )
}

export default ImageWithFallback
