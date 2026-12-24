import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from './useAuth.js'

// Logs out and returns to the homepage. Used by the navbar and the admin layout.
export function useLogout() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function logOut() {
    setIsLoggingOut(true)
    // Go home FIRST: otherwise a protected page would see "no user" and jump to the login page.
    navigate('/')
    try {
      await logout()
    } finally {
      setIsLoggingOut(false)
    }
  }

  return { logOut, isLoggingOut }
}
