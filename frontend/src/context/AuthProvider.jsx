import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiClient } from '../api/client.js'
import { AuthContext } from './AuthContext.js'
import { fetchCurrentUser, loginUser, logoutUser, registerUser } from '../api/authApi.js'

// Who is logged in, shared with the whole app.
// The login token lives ONLY in an HTTP-only cookie set by the backend. JavaScript can't read it,
// and nothing about the login is stored in localStorage/sessionStorage.
// On page load we ask the backend "who am I?" (GET /auth/me) to restore the session.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true) // true until the first /auth/me answer

  // Restore the session once when the app starts.
  useEffect(() => {
    let isCurrent = true
    fetchCurrentUser()
      .then((data) => isCurrent && setUser(data.user))
      .catch(() => isCurrent && setUser(null)) // 401 = not logged in (normal)
      .finally(() => isCurrent && setIsLoading(false))
    return () => {
      isCurrent = false
    }
  }, [])

  // If any later request says 401 (e.g. the 7-day login expired), treat the user as logged out.
  // Route guards then send them to the login page.
  useEffect(() => {
    const interceptorId = apiClient.interceptors.response.use(undefined, (error) => {
      const isAuthRequest = error.config?.url?.startsWith('/auth/')
      if (error.response?.status === 401 && !isAuthRequest) setUser(null)
      return Promise.reject(error)
    })
    return () => apiClient.interceptors.response.eject(interceptorId)
  }, [])

  const register = useCallback(async (details) => {
    const data = await registerUser(details)
    setUser(data.user)
    return data.user
  }, [])

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutUser()
    } finally {
      setUser(null) // log out locally even if the request failed
    }
  }, [])

  const refreshUser = useCallback(async () => {
    try {
      const data = await fetchCurrentUser()
      setUser(data.user)
    } catch {
      setUser(null)
    }
  }, [])

  const value = useMemo(
    () => ({ user, isLoading, isLoggedIn: Boolean(user), register, login, logout, refreshUser }),
    [user, isLoading, register, login, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
