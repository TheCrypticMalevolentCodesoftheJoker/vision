import { useEffect } from 'react'
import { AlertTriangle, Trash2, LogOut, HelpCircle } from 'lucide-react'
import { Button } from '@shared/components/Button/Button'
import styles from './ConfirmModal.module.scss'

export type ConfirmVariant = 'danger' | 'warning' | 'info'

interface Props {
  open: boolean
  title: string
  message?: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: ConfirmVariant
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

const ICONS: Record<ConfirmVariant, typeof HelpCircle> = {
  danger:  Trash2,
  warning: LogOut,
  info:    HelpCircle,
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel  = 'Cancelar',
  variant      = 'danger',
  loading      = false,
  onConfirm,
  onCancel,
}: Props) {
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onCancel])

  if (!open) return null

  const Icon = ICONS[variant]

  return (
    <div className={styles.overlay} onClick={onCancel}>
      <div
        className={`${styles.dialog} ${styles[variant]}`}
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-modal
      >
        <div className={styles.iconWrap}>
          <Icon size={24} />
        </div>

        <div className={styles.content}>
          <h3 className={styles.title}>{title}</h3>
          {message && <p className={styles.message}>{message}</p>}
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant="primary"
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
