import { Video, VideoOff } from 'lucide-react'
import type { CameraDevice } from '@shared/types/api.types'
import styles from './CameraSelector.module.scss'

interface Props {
  cameras: CameraDevice[]
  selected: string
  onSelect: (id: string) => void
  permissionDenied?: boolean
}

export function CameraSelector({ cameras, selected, onSelect, permissionDenied }: Props) {
  if (permissionDenied) {
    return (
      <div className={styles.denied}>
        <VideoOff size={14} />
        <span>Sin permiso de cámara</span>
      </div>
    )
  }

  return (
    <div className={styles.wrapper}>
      <Video size={14} className={styles.icon} />
      <select
        className={styles.select}
        value={selected}
        onChange={(e) => onSelect(e.target.value)}
      >
        {cameras.map((cam) => (
          <option key={cam.id} value={cam.id}>
            {cam.label}
          </option>
        ))}
      </select>
    </div>
  )
}
