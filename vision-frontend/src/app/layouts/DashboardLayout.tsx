import type { ReactNode } from 'react'
import { Sidebar } from '@shared/components/Sidebar/Sidebar'
import { ROUTES } from '@app/router/routes'
import { useAuthorization } from '@core/auth/authorization'
import { Permission } from '@core/auth/permissions'
import styles from './AppLayout.module.scss'
import { Header } from '@shared/components/Header/Header'
import {
  LayoutDashboard, Users, Tag, Package,
  Warehouse, ShoppingCart, Camera, Settings, History
} from 'lucide-react'

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { hasPermission, role } = useAuthorization()

  const allItems = [
    { to: ROUTES.DASHBOARD,   label: 'Dashboard',   icon: LayoutDashboard, permission: Permission.DASHBOARD_VIEW },
    { to: ROUTES.USERS,       label: 'Usuarios',    icon: Users,           permission: Permission.USERS_MANAGE },
    { to: ROUTES.CATEGORIES,  label: 'Categorías',  icon: Tag,             permission: Permission.CATEGORIES_MANAGE },
    { to: ROUTES.PRODUCTS,    label: 'Productos',   icon: Package,         permission: Permission.PRODUCTS_MANAGE },
    { to: ROUTES.INVENTORY,   label: 'Inventario',  icon: Warehouse,       permission: Permission.INVENTORY_VIEW },
    { to: ROUTES.MOVEMENTS,   label: 'Movimientos', icon: History,         permission: Permission.MOVEMENTS_VIEW },
    { to: ROUTES.SALES,       label: 'Ventas',      icon: ShoppingCart,    permission: Permission.SALES_VIEW },
    { to: ROUTES.DETECTIONS,  label: 'Detecciones', icon: Camera,          permission: Permission.DETECTIONS_VIEW },
    { to: ROUTES.SETTINGS,    label: 'Configuración', icon: Settings,      permission: Permission.SETTINGS_VIEW },
  ]

  const items = allItems.filter(item => hasPermission(item.permission))

  return (
    <div className={styles.root}>
      <Sidebar items={items} role={role || 'OPERADOR'} />
      <div className={styles.contentWrapper}>
        <Header />
        <main className={styles.main}>{children}</main>
      </div>
    </div>
  )
}
