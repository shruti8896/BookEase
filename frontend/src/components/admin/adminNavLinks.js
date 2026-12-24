import { CalendarClock, CalendarDays, LayoutDashboard, Scissors } from 'lucide-react'

// Sidebar links for the admin area. `end` makes "/admin" active only on the dashboard itself.
export const adminNavLinks = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Appointments', to: '/admin/appointments', icon: CalendarDays },
  { label: 'Services', to: '/admin/services', icon: Scissors },
  { label: 'Availability', to: '/admin/slots', icon: CalendarClock },
]
