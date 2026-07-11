import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from '@app/store/auth.store'
import { useAuthorization } from '@core/auth/authorization'
import { Permission } from '@core/auth/permissions'
import { AuthLayout } from '@app/layouts/AuthLayout'
import { DashboardLayout } from '@app/layouts/DashboardLayout'
import { ProtectedRoute } from './ProtectedRoute'
import { HomeRedirect } from './HomeRedirect'
import { ROUTES } from './routes'

// Feature Pages
import { LoginPage } from '@features/auth/presentation/pages/LoginPage'
import { AdminDashboard } from '@features/dashboard/presentation/pages/AdminDashboard'
import { OperatorDashboard } from '@features/dashboard/presentation/pages/OperatorDashboard'
import { UsersPage } from '@features/users/presentation/pages/UsersPage'
import { UserDetailPage } from '@features/users/presentation/pages/UserDetailPage'
import { UserFormPage } from '@features/users/presentation/pages/UserFormPage'
import { CategoriesPage } from '@features/categories/presentation/pages/CategoriesPage'
import { CategoryDetailPage } from '@features/categories/presentation/pages/CategoryDetailPage'
import { CategoryFormPage } from '@features/categories/presentation/pages/CategoryFormPage'
import { ProductsPage } from '@features/products/presentation/pages/ProductsPage'
import { ProductDetailPage } from '@features/products/presentation/pages/ProductDetailPage'
import { ProductFormPage } from '@features/products/presentation/pages/ProductFormPage'
import { AdminInventoryPage } from '@features/inventory/presentation/pages/AdminInventoryPage'
import { OperatorInventoryPage } from '@features/inventory/presentation/pages/OperatorInventoryPage'
import { AdminMovementsPage } from '@features/movements/presentation/pages/AdminMovementsPage'
import { OperatorMovementsPage } from '@features/movements/presentation/pages/OperatorMovementsPage'
import { SalesPage } from '@features/sales/presentation/pages/SalesPage'
import { OperatorSalesPage } from '@features/sales/presentation/pages/OperatorSalesPage'
import { OperatorWorkspacePage } from '@features/sales/presentation/pages/OperatorWorkspacePage'
import { SaleDetailPage } from '@features/sales/presentation/pages/SaleDetailPage'
import { DetectionPage } from '@features/detections/presentation/pages/DetectionPage'
import { DetectionDetailPage } from '@features/detections/presentation/pages/DetectionDetailPage'
import { SettingsPage } from '@features/settings/presentation/pages/SettingsPage'

export function AppRouter() {
  const hydrate = useAuthStore((s) => s.hydrate)
  const { hasPermission } = useAuthorization()

  useEffect(() => {
    hydrate()
  }, [hydrate])

  const isAdmin = hasPermission(Permission.USERS_MANAGE)

  return (
    <BrowserRouter>
      <Routes>
        {/* Root Route Redirect */}
        <Route path="/" element={<HomeRedirect />} />

        {/* Public Routes */}
        <Route path={ROUTES.LOGIN} element={<AuthLayout><LoginPage /></AuthLayout>} />

        {/* Secure Dashboard Routes */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Routes>
                  {/* Dashboard */}
                  <Route
                    path={ROUTES.DASHBOARD.substring(1)}
                    element={isAdmin ? <AdminDashboard /> : <OperatorDashboard />}
                  />

                  {/* Users (Admin Only) */}
                  <Route
                    path={ROUTES.USERS.substring(1)}
                    element={
                      <ProtectedRoute requiredPermission={Permission.USERS_MANAGE}>
                        <UsersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTES.USER_NEW.substring(1)}
                    element={
                      <ProtectedRoute requiredPermission={Permission.USERS_MANAGE}>
                        <UserFormPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="users/:id"
                    element={
                      <ProtectedRoute requiredPermission={Permission.USERS_MANAGE}>
                        <UserDetailPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="users/:id/edit"
                    element={
                      <ProtectedRoute requiredPermission={Permission.USERS_MANAGE}>
                        <UserFormPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Categories (Admin Only) */}
                  <Route
                    path={ROUTES.CATEGORIES.substring(1)}
                    element={
                      <ProtectedRoute requiredPermission={Permission.CATEGORIES_MANAGE}>
                        <CategoriesPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTES.CATEGORY_NEW.substring(1)}
                    element={
                      <ProtectedRoute requiredPermission={Permission.CATEGORIES_MANAGE}>
                        <CategoryFormPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="categories/:id"
                    element={
                      <ProtectedRoute requiredPermission={Permission.CATEGORIES_MANAGE}>
                        <CategoryDetailPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="categories/:id/edit"
                    element={
                      <ProtectedRoute requiredPermission={Permission.CATEGORIES_MANAGE}>
                        <CategoryFormPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Products (Admin Only) */}
                  <Route
                    path={ROUTES.PRODUCTS.substring(1)}
                    element={
                      <ProtectedRoute requiredPermission={Permission.PRODUCTS_MANAGE}>
                        <ProductsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTES.PRODUCT_NEW.substring(1)}
                    element={
                      <ProtectedRoute requiredPermission={Permission.PRODUCTS_MANAGE}>
                        <ProductFormPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="products/:id"
                    element={
                      <ProtectedRoute requiredPermission={Permission.PRODUCTS_MANAGE}>
                        <ProductDetailPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="products/:id/edit"
                    element={
                      <ProtectedRoute requiredPermission={Permission.PRODUCTS_MANAGE}>
                        <ProductFormPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Inventory (Shared but dynamic page) */}
                  <Route
                    path={ROUTES.INVENTORY.substring(1)}
                    element={isAdmin ? <AdminInventoryPage /> : <OperatorInventoryPage />}
                  />

                  {/* Movements (Shared but dynamic page) */}
                  <Route
                    path={ROUTES.MOVEMENTS.substring(1)}
                    element={isAdmin ? <AdminMovementsPage /> : <OperatorMovementsPage />}
                  />

                  {/* Sales */}
                  <Route
                    path={ROUTES.SALES.substring(1)}
                    element={isAdmin ? <SalesPage /> : <OperatorSalesPage />}
                  />
                  <Route
                    path={ROUTES.SALE_NEW.substring(1)}
                    element={
                      <ProtectedRoute requiredPermission={Permission.SALES_CREATE}>
                        <OperatorWorkspacePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="sales/:id" element={<SaleDetailPage />} />

                  {/* Detections (Admin Only) */}
                  <Route
                    path={ROUTES.DETECTIONS.substring(1)}
                    element={
                      <ProtectedRoute requiredPermission={Permission.DETECTIONS_VIEW}>
                        <DetectionPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="detections/:id"
                    element={
                      <ProtectedRoute requiredPermission={Permission.DETECTIONS_VIEW}>
                        <DetectionDetailPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Settings (Admin Only) */}
                  <Route
                    path={ROUTES.SETTINGS.substring(1)}
                    element={
                      <ProtectedRoute requiredPermission={Permission.SETTINGS_VIEW}>
                        <SettingsPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Fallback inside dashboard */}
                  <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
                </Routes>
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to={ROUTES.LOGIN} replace />} />
      </Routes>
    </BrowserRouter>
  )
}
