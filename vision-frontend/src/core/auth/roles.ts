import { Permission } from './permissions'

export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  ADMIN: [
    Permission.DASHBOARD_VIEW,
    Permission.USERS_VIEW,
    Permission.USERS_MANAGE,
    Permission.CATEGORIES_VIEW,
    Permission.CATEGORIES_MANAGE,
    Permission.PRODUCTS_VIEW,
    Permission.PRODUCTS_MANAGE,
    Permission.INVENTORY_VIEW,
    Permission.INVENTORY_MANAGE,
    Permission.MOVEMENTS_VIEW,
    Permission.SALES_VIEW,
    Permission.SALES_DETAILS,
    Permission.DETECTIONS_VIEW,
    Permission.DETECTIONS_DETAILS,
    Permission.SETTINGS_VIEW,
    Permission.SETTINGS_MANAGE
  ],
  OPERADOR: [
    Permission.DASHBOARD_VIEW,
    Permission.INVENTORY_VIEW,
    Permission.MOVEMENTS_VIEW,
    Permission.SALES_VIEW,
    Permission.SALES_CREATE,
    Permission.SALES_DETAILS
  ]
}
