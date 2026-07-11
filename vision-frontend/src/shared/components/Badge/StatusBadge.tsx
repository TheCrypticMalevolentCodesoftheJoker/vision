import styles from './StatusBadge.module.scss'

type Status = 'active' | 'inactive' | 'ok' | 'low' | 'out' | 'ACTIVE' | 'COMPLETED'

const LABELS: Record<Status, string> = {
  active: 'Activo',
  inactive: 'Inactivo',
  ok: 'Normal',
  low: 'Bajo',
  out: 'Sin stock',
  ACTIVE: 'Activa',
  COMPLETED: 'Completada',
}

interface Props {
  status: Status
}

export function StatusBadge({ status }: Props) {
  return (
    <span className={`${styles.badge} ${styles[status.toLowerCase() as Status]}`}>
      {LABELS[status] ?? status}
    </span>
  )
}
