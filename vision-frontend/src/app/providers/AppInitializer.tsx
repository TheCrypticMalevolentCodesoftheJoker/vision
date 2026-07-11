import { useEffect, type ReactNode } from 'react'
import { useAuthStore } from '@app/store/auth.store'

interface Props {
  children: ReactNode
}

export function AppInitializer({ children }: Props) {
  const hydrate = useAuthStore((s) => s.hydrate)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  return <>{children}</>
}
