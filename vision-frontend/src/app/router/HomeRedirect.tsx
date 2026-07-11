import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@app/store/auth.store'
import { ROUTES } from './routes'

export function HomeRedirect() {
  const { isAuthenticated } = useAuthStore()

  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />
  }

  return <Navigate to={ROUTES.LOGIN} replace />
}
