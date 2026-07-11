import { useAuthStore } from '@app/store/auth.store'
import { Permission } from './permissions'
import { ROLE_PERMISSIONS } from './roles'

export function hasPermission(role: string | undefined, permission: Permission): boolean {
  if (!role) return false
  const permissions = ROLE_PERMISSIONS[role] || []
  return permissions.includes(permission)
}

export function useAuthorization() {
  const user = useAuthStore((s) => s.user)
  const role = user?.role

  const checkPermission = (permission: Permission): boolean => {
    return hasPermission(role, permission)
  }

  const permissions = role ? ROLE_PERMISSIONS[role] || [] : []

  return {
    hasPermission: checkPermission,
    permissions,
    role
  }
}
