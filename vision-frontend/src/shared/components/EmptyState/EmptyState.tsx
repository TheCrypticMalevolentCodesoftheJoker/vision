import type { LucideIcon } from 'lucide-react'
import { Inbox } from 'lucide-react'
import styles from './EmptyState.module.scss'

interface Props {
  title?: string
  description?: string
  icon?: LucideIcon
  action?: React.ReactNode
}

export function EmptyState({
  title = 'Sin resultados',
  description = 'No hay datos para mostrar.',
  icon: Icon = Inbox,
  action,
}: Props) {
  return (
    <div className={styles.wrapper}>
      <Icon size={40} className={styles.icon} />
      <h4 className={styles.title}>{title}</h4>
      <p className={styles.desc}>{description}</p>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
