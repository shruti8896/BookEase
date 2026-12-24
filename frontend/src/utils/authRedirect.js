// Where a user should land after logging in or registering.
// Admins work in /admin; customers use the booking pages.
// `from` is the page they tried to open before being sent to the login page (if any).

export function homePathFor(user) {
  return user?.role === 'admin' ? '/admin' : '/book'
}

export function pathAfterLogin(user, from) {
  const fromPath = from ? `${from.pathname ?? ''}${from.search ?? ''}` : ''
  const isAdminPage = fromPath.startsWith('/admin')

  if (user.role === 'admin') return isAdminPage ? fromPath : '/admin'
  // Customers: go back to the page they wanted, unless it was an admin page.
  return fromPath && !isAdminPage ? fromPath : homePathFor(user)
}
