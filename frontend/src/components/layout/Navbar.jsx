import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { CalendarDays, CircleUser, LayoutDashboard, LogIn, LogOut, Menu, X } from 'lucide-react'
import Logo from './Logo.jsx'
import Button from '../ui/Button.jsx'
import ButtonLink from '../ui/ButtonLink.jsx'
import { getAccountLinks, navLinks } from './navLinks.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useLogout } from '../../hooks/useLogout.js'

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2'

// Hash links ("/#contact") are plain links; page links use NavLink to show the active page.
function NavItem({ link, className, onClick }) {
  if (link.to.includes('#')) {
    return (
      <Link
        to={link.to}
        onClick={onClick}
        className={`${className} text-stone-600 hover:text-stone-900`}
      >
        {link.label}
      </Link>
    )
  }

  return (
    <NavLink
      to={link.to}
      end={link.end}
      onClick={onClick}
      className={({ isActive }) =>
        `${className} ${isActive ? 'font-semibold text-brand-700' : 'text-stone-600 hover:text-stone-900'}`
      }
    >
      {link.label}
    </NavLink>
  )
}

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { user, isLoading } = useAuth()
  const { logOut, isLoggingOut } = useLogout()
  const isCustomer = user?.role === 'customer'
  const isAdmin = user?.role === 'admin'

  // Close the mobile menu with the Escape key.
  useEffect(() => {
    if (!isMenuOpen) return

    function handleKeyDown(event) {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  const closeMenu = () => setIsMenuOpen(false)

  function handleLogout() {
    closeMenu()
    logOut()
  }

  // Shown instead of "Log in" when someone is logged in.
  const logoutButton = (fullWidth) => (
    <Button
      variant="ghost"
      onClick={handleLogout}
      loading={isLoggingOut}
      className={fullWidth ? 'w-full' : ''}
    >
      {!isLoggingOut && <LogOut className="size-4" aria-hidden="true" />}
      {isLoggingOut ? 'Logging out…' : 'Log out'}
    </Button>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        {/* Desktop links */}
        <ul className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <li key={link.to}>
              <NavItem link={link} className={`rounded-md text-sm ${FOCUS_RING}`} />
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          {user && (
            <span className="inline-flex max-w-40 items-center gap-1.5 truncate text-sm text-stone-600">
              <CircleUser className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{user.name}</span>
            </span>
          )}
          {user && logoutButton(false)}
          {!user && !isLoading && (
            <ButtonLink to="/login" variant="ghost">
              <LogIn className="size-4" aria-hidden="true" />
              Log in
            </ButtonLink>
          )}
          {(!user || isCustomer) && (
            <ButtonLink to="/book">
              <CalendarDays className="size-4" aria-hidden="true" />
              Book appointment
            </ButtonLink>
          )}
          {isAdmin && (
            <ButtonLink to="/admin">
              <LayoutDashboard className="size-4" aria-hidden="true" />
              Admin dashboard
            </ButtonLink>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className={`inline-flex size-10 items-center justify-center rounded-lg text-stone-700 hover:bg-stone-100 lg:hidden ${FOCUS_RING}`}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Menu className="size-5" aria-hidden="true" />
          )}
        </button>
      </nav>

      {/* Mobile menu panel */}
      {isMenuOpen && (
        <div id="mobile-menu" className="border-t border-stone-200 bg-white lg:hidden">
          <ul className="mx-auto w-full max-w-6xl space-y-1 px-4 py-4 sm:px-6">
            {[...navLinks, ...getAccountLinks(user)].map((link) => (
              <li key={link.to}>
                <NavItem
                  link={link}
                  onClick={closeMenu}
                  className={`block rounded-lg px-3 py-2.5 text-base hover:bg-stone-50 ${FOCUS_RING}`}
                />
              </li>
            ))}
            {user && (
              <li className="border-t border-stone-200 pt-3">
                <p className="px-3 pb-2 text-sm text-stone-500">
                  Logged in as <span className="font-medium text-stone-900">{user.name}</span>
                </p>
                {logoutButton(true)}
              </li>
            )}
            {(!user || isCustomer) && (
              <li className="pt-3">
                <ButtonLink to="/book" className="w-full" onClick={closeMenu}>
                  <CalendarDays className="size-4" aria-hidden="true" />
                  Book appointment
                </ButtonLink>
              </li>
            )}
          </ul>
        </div>
      )}
    </header>
  )
}

export default Navbar
