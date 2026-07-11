import type { ReactNode } from 'react'
import styles from './AuthLayout.module.scss'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.root}>
      <div className={styles.card}>{children}</div>
    </div>
  )
}
