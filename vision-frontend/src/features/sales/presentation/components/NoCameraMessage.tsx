import { VideoOff } from 'lucide-react'
import styles from './NoCameraMessage.module.scss'

export function NoCameraMessage() {
  return (
    <div className={styles.wrapper}>
      <VideoOff size={40} strokeWidth={1.5} className={styles.icon} />
      <p className={styles.title}>Sin cámara disponible</p>
      <p className={styles.sub}>Conecta una cámara o revisa los permisos del navegador.</p>
    </div>
  )
}
