import { NavLink } from 'react-router'
import { ExternalLink } from 'lucide-react'
import Logo from '../layout/Logo.jsx'
import { adminNavLinks } from './adminNavLinks.js'

function linkClasses({ isActive }) {
  const base =
    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'
  return isActive
    ? `${base} bg-brand-50 text-brand-700`
    : `${base} text-stone-600 hover:bg-stone-100 hover:text-stone-900`
}

// The list of admin links. Used in the fixed desktop sidebar and in the mobile drawer.
// onNavigate lets the drawer close itself after a link is clicked.
function AdminSidebar({ onNavigate }) {
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="px-2 pt-1">
        <Logo />
        <p className="mt-1 text-xs font-medium uppercase tracking-wide text-stone-500">Admin</p>
      </div>

      <nav aria-label="Admin" className="flex-1">
        <ul className="space-y-1">
          {adminNavLinks.map((link) => {
            const Icon = link.icon
            return (
              <li key={link.to}>
                <NavLink to={link.to} end={link.end} className={linkClasses} onClick={onNavigate}>
                  <Icon className="size-5" aria-hidden="true" />
                  {link.label}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>

      <NavLink to="/" className={linkClasses({ isActive: false })} onClick={onNavigate}>
        <ExternalLink className="size-5" aria-hidden="true" />
        View website
      </NavLink>
    </div>
  )
}

export default AdminSidebar
