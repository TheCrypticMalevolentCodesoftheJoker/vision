import { useEffect } from 'react'
import { useUiStore } from '@app/store/ui.store'

export function usePageTitle(title: string) {
  const setPageTitle = useUiStore((s) => s.setPageTitle)
  useEffect(() => {
    setPageTitle(title)
    return () => setPageTitle(null)
  }, [title, setPageTitle])
}
