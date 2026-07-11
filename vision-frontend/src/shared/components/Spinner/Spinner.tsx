import styles from './Spinner.module.scss'

interface Props { size?: number; label?: string }

export function Spinner({ size = 24, label = 'Cargando...' }: Props) {
  return (
    <div className={styles.wrapper} role="status" aria-label={label}>
      <span className={styles.ring} style={{ width: size, height: size }} />
    </div>
  )
}
