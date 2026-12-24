import { Navigate, Outlet, useLocation } from 'react-router'
import Container from '../ui/Container.jsx'
import LoadingState from '../ui/LoadingState.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { homePathFor } from '../../utils/authRedirect.js'

// Route guard for the user experience only. The BACKEND checks login and role on every
// request — this just avoids showing pages that would fail.
//   <Route element={<RequireAuth role="customer" />}> … customer pages … </Route>
//   <Route element={<RequireAuth role="admin" />}> … admin pages … </Route>
function RequireAuth({ role }) {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  // Wait for the first "who am I?" answer instead of redirecting too early.
  if (isLoading) {
    return (
      <Container className="py-16">
        <LoadingState message="Checking your account…" />
      </Container>
    )
  }

  // Not logged in → login page, then come back here (including ?serviceId=…).
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  // Wrong kind of account → that account's own start page
  // (a customer opening /admin goes to /book; an admin opening /book goes to /admin).
  if (role && user.role !== role) {
    return <Navigate to={homePathFor(user)} replace />
  }

  return <Outlet />
}

export default RequireAuth
