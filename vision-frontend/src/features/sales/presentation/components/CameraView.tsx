import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import styles from './CameraView.module.scss'

interface Props {
  cameraId: string
  videoRef?: RefObject<HTMLVideoElement | null>
  className?: string
  onPlaying?: () => void
  onWaiting?: () => void
}

export function CameraView({ cameraId, videoRef, className, onPlaying, onWaiting }: Props) {
  const internalRef = useRef<HTMLVideoElement | null>(null)

  const setRef = (el: HTMLVideoElement | null) => {
    internalRef.current = el
    if (videoRef) (videoRef as React.MutableRefObject<HTMLVideoElement | null>).current = el
  }

  useEffect(() => {
    let stream: MediaStream | null = null

    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { deviceId: { exact: cameraId } },
          audio: false,
        })
        if (internalRef.current) {
          internalRef.current.srcObject = stream
        }
      } catch {
        // Camera unavailable — video stays blank
      }
    }

    start()

    return () => {
      stream?.getTracks().forEach((t) => t.stop())
      if (internalRef.current) internalRef.current.srcObject = null
    }
  }, [cameraId])

  return (
    <div className={`${styles.wrapper} ${className ?? ''}`}>
      <video
        ref={setRef}
        autoPlay
        playsInline
        muted
        onPlaying={onPlaying}
        onWaiting={onWaiting}
        className={styles.video}
      />
    </div>
  )
}
