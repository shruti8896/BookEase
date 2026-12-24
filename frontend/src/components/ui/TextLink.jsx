import { Link } from 'react-router'

// Inline text link in brand colour (STYLE.md §1.2).
function TextLink({ to, children, className = '', ...rest }) {
  return (
    <Link
      to={to}
      className={`rounded-sm font-semibold text-brand-700 underline-offset-4 hover:text-brand-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${className}`}
      {...rest}
    >
      {children}
    </Link>
  )
}

export default TextLink
