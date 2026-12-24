import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { pathAfterLogin } from '../../utils/authRedirect.js'

// Login and Register pages. Once someone is logged in, send them on:
// admins → admin dashboard, customers → the page they wanted (or the booking page).
function GuestOnly() {
  const { user } = useAuth()
  const location = useLocation()

  if (user) {
    const from = location.state?.from
    const target = pathAfterLogin(user, from)
    // Going back to the page they came from? Hand its saved state back too
    // (e.g. the AI Advisor keeps the text the customer had typed).
    const isReturning = from && target === `${from.pathname ?? ''}${from.search ?? ''}`
    return <Navigate to={target} state={isReturning ? from.state : undefined} replace />
  }
  return <Outlet />
}

export default GuestOnly
