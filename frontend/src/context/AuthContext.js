import { createContext } from 'react'

// Shared auth state. The value is provided by <AuthProvider> (AuthProvider.jsx)
// and read with the useAuth() hook (hooks/useAuth.js).
export const AuthContext = createContext(null)
