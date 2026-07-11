import { createContext, useContext, type ReactNode } from 'react'
import { useAuthStore } from '@app/store/auth.store'

const AuthContext = createContext<any>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, logout } = useAuthStore()
  return (
    <AuthContext.Provider value={{ user, isAuthenticated, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
