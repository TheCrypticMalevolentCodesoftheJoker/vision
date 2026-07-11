import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@app/store/auth.store'
import { useAuthorization } from '@core/auth/authorization'
import { Permission } from '@core/auth/permissions'
import { ROUTES } from './routes'

interface Props {
  children: React.ReactNode
  requiredPermission?: Permission
}

export function ProtectedRoute({ children, requiredPermission }: Props) {
  const { user, isAuthenticated } = useAuthStore()
  const { hasPermission } = useAuthorization()

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} replace />
  }

  if (requiredPermission && !hasPermission(requiredPermission)) {
    return <Navigate to={ROUTES.DASHBOARD} replace />
  }

  return <>{children}</>
}
