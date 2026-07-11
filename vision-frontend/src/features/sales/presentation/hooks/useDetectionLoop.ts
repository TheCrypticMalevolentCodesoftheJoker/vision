import { useEffect, useRef } from 'react'
import type { Product } from '@shared/types/product.types'
import type { YoloDetection } from '@shared/types/detection.types'
import type { LocalDetection } from './useConfirmSale'
import type { SaleItem } from '@shared/types/sale.types'

interface UseDetectionLoopOptions {
  running: boolean
  videoRef: React.RefObject<HTMLVideoElement | null>
  products: Product[]
  sessionStartedAt: React.RefObject<string>
  detectedKeys: React.RefObject<Set<string>>
  localDetections: React.RefObject<LocalDetection[]>
  onProductDetected: (item: SaleItem) => void
}

export function useDetectionLoop({
  running,
  videoRef,
  products,
  sessionStartedAt,
  detectedKeys,
  localDetections,
  onProductDetected,
}: UseDetectionLoopOptions) {
  const productsRef = useRef(products)
  productsRef.current = products
  const onProductDetectedRef = useRef(onProductDetected)
  onProductDetectedRef.current = onProductDetected

  useEffect(() => {
    if (!running) return

    const interval = setInterval(async () => {
      const video = videoRef.current
      if (!video || video.readyState < 2) return

      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth || 640
      canvas.height = video.videoHeight || 480
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.drawImage(video, 0, 0)
      const frameData = canvas.toDataURL('image/jpeg', 0.7).split(',')[1]

      try {
        const result = await (window as any).electronAPI?.ai?.detect(frameData)
        const detections: YoloDetection[] = result?.detections ?? []

        for (const det of detections) {
          if (det.confidence < 0.5) continue
          const key = det.tracking_id ?? det.class_name
          if (detectedKeys.current.has(key)) continue

          const product = productsRef.current.find((p) => p.yolo_class === det.class_name)
          if (!product) continue

          const detectedAt = new Date()
          detectedKeys.current.add(key)
          onProductDetectedRef.current({
            product_id: product.id,
            quantity: 1,
            unit_price: product.price,
          })
          localDetections.current.push({
            product_id: product.id,
            tracking_id: det.tracking_id ?? undefined,
            confidence: det.confidence,
            detected_at: detectedAt.toISOString(),
            detection_latency_ms:
              detectedAt.getTime() - new Date(sessionStartedAt.current).getTime(),
          })
        }
      } catch {}
    }, 500)

    return () => clearInterval(interval)
  }, [running])
}
