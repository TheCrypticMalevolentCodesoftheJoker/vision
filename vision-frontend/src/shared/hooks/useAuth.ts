import { useAuthStore } from '@app/store/auth.store'

export function useAuth() {
  const user = useAuthStore((s) => s.user)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const logout = useAuthStore((s) => s.logout)

  return {
    user,
    isAuthenticated,
    isAdmin: user?.role === 'ADMIN',
    isOperator: user?.role === 'OPERADOR',
    logout,
  }
}
