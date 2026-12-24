import { Link } from 'react-router'
import { getButtonClasses } from './buttonStyles.js'

// A React Router <Link> that looks like a button.
function ButtonLink({ to, variant, size, className, children, ...rest }) {
  return (
    <Link to={to} className={getButtonClasses({ variant, size, className })} {...rest}>
      {children}
    </Link>
  )
}

export default ButtonLink
