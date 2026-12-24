import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { pathAfterLogin } from '../../utils/authRedirect.js'

// Login and Register pages. Once someone is logged in, send them on:
// admins → admin dashboard, customers → the page they wanted (or the booking page).
function GuestOnly() {
  const { user } = useAuth()
  const location = useLocation()

  if (user) {
    return <Navigate to={pathAfterLogin(user, location.state?.from)} replace />
  }
  return <Outlet />
}

export default GuestOnly
