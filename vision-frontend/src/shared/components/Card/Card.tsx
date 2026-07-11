import type { ReactNode } from 'react'
import styles from './Card.module.scss'

interface Props {
  children: ReactNode
  className?: string
  padding?: boolean
}

export function Card({ children, className = '', padding = true }: Props) {
  return (
    <div className={`${styles.card} ${padding ? styles.pad : ''} ${className}`}>
      {children}
    </div>
  )
}
