import { toast, type Toast as HotToast } from 'react-hot-toast'
import { CheckCircle, XCircle, AlertCircle, Loader, X } from 'lucide-react'
import styles from './Toast.module.scss'

interface Props {
  t: HotToast
}

const ICONS = {
  success: <CheckCircle size={16} />,
  error:   <XCircle size={16} />,
  loading: <Loader size={16} className={styles.spin} />,
  blank:   <AlertCircle size={16} />,
  custom:  null,
}

export function ToastItem({ t }: Props) {
  const icon = ICONS[t.type] ?? ICONS.blank

  return (
    <div className={`${styles.toast} ${styles[t.type]} ${t.visible ? styles.show : styles.hide}`}>
      {icon && <span className={`${styles.icon} ${styles[t.type]}`}>{icon}</span>}
      <span className={styles.message}>{t.message as string}</span>
      <button type="button" className={styles.close} onClick={() => toast.dismiss(t.id)}>
        <X size={13} />
      </button>
    </div>
  )
}
