// Links shown in the navbar and footer.
// "end: true" means the link is only "active" on that exact path.
export const navLinks = [
  { label: 'Home', to: '/', end: true },
  { label: 'Services', to: '/services' },
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'AI Advisor', to: '/advisor' },
  { label: 'Contact', to: '/#contact' },
]

// Account links for the mobile menu, depending on who is logged in.
export const guestAccountLinks = [
  { label: 'Log in', to: '/login' },
  { label: 'Register', to: '/register' },
]
export const customerAccountLinks = [{ label: 'My appointments', to: '/my-appointments' }]
export const adminAccountLinks = [{ label: 'Admin dashboard', to: '/admin' }]

// The account links for the current user (null = not logged in).
export function getAccountLinks(user) {
  if (!user) return guestAccountLinks
  return user.role === 'admin' ? adminAccountLinks : customerAccountLinks
}
