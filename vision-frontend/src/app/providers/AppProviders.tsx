import type { ReactNode } from 'react'
import { Toaster } from 'react-hot-toast'
import { QueryProvider } from './QueryProvider'
import { AuthProvider } from './AuthProvider'
import { AppInitializer } from './AppInitializer'
import { ToastItem } from '@shared/components/Toast/Toast'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <AuthProvider>
        <AppInitializer>
          {children}
          <Toaster
            position="bottom-right"
            containerStyle={{ bottom: 24, right: 24 }}
            toastOptions={{ duration: 3500 }}
          >
            {(t) => <ToastItem t={t} />}
          </Toaster>
        </AppInitializer>
      </AuthProvider>
    </QueryProvider>
  )
}
