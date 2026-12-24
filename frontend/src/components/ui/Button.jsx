import { getButtonClasses } from './buttonStyles.js'
import Spinner from './Spinner.jsx'

// A regular <button>. For navigation use <ButtonLink> instead.
// While `loading` is true the button is disabled and shows a spinner.
function Button({
  variant,
  size,
  className,
  type = 'button',
  loading = false,
  disabled = false,
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      className={getButtonClasses({ variant, size, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Spinner className="size-4" />}
      {children}
    </button>
  )
}

export default Button
