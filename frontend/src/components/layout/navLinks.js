// Links shown in the navbar and footer.
// "end: true" means the link is only "active" on that exact path.
export const navLinks = [
  { label: 'Home', to: '/', end: true },
  { label: 'Services', to: '/services' },
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'AI Advisor', to: '/advisor' },
  { label: 'Contact', to: '/#contact' },
]

// Account pages. (After real login is added, these will change based on who is logged in.)
export const accountLinks = [
  { label: 'My appointments', to: '/my-appointments' },
  { label: 'Log in', to: '/login' },
  { label: 'Register', to: '/register' },
]
