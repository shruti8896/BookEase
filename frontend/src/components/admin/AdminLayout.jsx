import { useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import { CircleUser, LogOut, Menu, X } from 'lucide-react'
import Button from '../ui/Button.jsx'
import AdminSidebar from './AdminSidebar.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useLogout } from '../../hooks/useLogout.js'

// Frame for every /admin page: sidebar (fixed on desktop, a drawer on mobile),
// a header with the admin's name and a logout button, then the page itself.
function AdminLayout() {
  const { user } = useAuth()
  const { logOut, isLoggingOut } = useLogout()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  // Close the mobile drawer with the Escape key. (Clicking a link closes it via onNavigate.)
  useEffect(() => {
    if (!isMenuOpen) return
    function handleKeyDown(event) {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-stone-200 bg-white lg:block">
        <AdminSidebar />
      </aside>

      {/* Mobile drawer */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-stone-900/40"
            aria-label="Close menu"
            onClick={() => setIsMenuOpen(false)}
          />
          <aside id="admin-menu" className="relative h-full w-64 bg-white shadow-xl">
            <AdminSidebar onNavigate={() => setIsMenuOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-stone-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            className="rounded-lg p-2 text-stone-600 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:hidden"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="admin-menu"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            {isMenuOpen ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
          </button>

          <p className="font-display text-lg font-semibold text-stone-900">Salon admin</p>

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden items-center gap-2 text-right sm:flex">
              <div>
                <p className="text-sm font-medium text-stone-900">{user?.name}</p>
                <p className="text-xs text-stone-500">{user?.email}</p>
              </div>
              <CircleUser className="size-8 text-brand-600" aria-hidden="true" />
            </div>
            <Button variant="secondary" size="sm" onClick={logOut} loading={isLoggingOut}>
              {!isLoggingOut && <LogOut className="size-4" aria-hidden="true" />}
              {isLoggingOut ? 'Logging out…' : 'Log out'}
            </Button>
          </div>
        </header>

        <main id="main" className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
