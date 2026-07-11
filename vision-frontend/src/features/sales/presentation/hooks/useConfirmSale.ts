import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useCreateSale } from './useSales'
import { detectionsService } from '@features/detections/services/detections.service'
import type { CreateSaleDto, SaleItem, PaymentMethod } from '@shared/types/sale.types'
import type { CreateDetectionDto } from '@shared/types/detection.types'

export interface LocalDetection {
  product_id: string
  tracking_id?: string
  confidence?: number
  detected_at: string
  detection_latency_ms?: number
}

interface ConfirmParams {
  cameraName: string
  operatorId: string
  sessionStartedAt: string
  detections: LocalDetection[]
  items: SaleItem[]
  paymentMethod: PaymentMethod
}

export function useConfirmSale() {
  const qc = useQueryClient()
  const createSale = useCreateSale()

  const { mutateAsync: confirmSale, isPending } = useMutation({
    mutationFn: async (params: ConfirmParams) => {
      const now = new Date()
      const start = new Date(params.sessionStartedAt)
      const durationSeconds = Math.max(1, Math.round((now.getTime() - start.getTime()) / 1000))

      const saleDto: CreateSaleDto = {
        payment_method: params.paymentMethod,
        user_id: params.operatorId,
        items: params.items,
      }

      const detectionDto: CreateDetectionDto = {
        operator_id: params.operatorId,
        camera_name: params.cameraName,
        started_at: params.sessionStartedAt,
        ended_at: now.toISOString(),
        duration_seconds: durationSeconds,
        details: params.detections.map((d) => ({
          product_id: d.product_id,
          detected_at: d.detected_at,
          tracking_id: d.tracking_id,
          confidence: d.confidence,
          detection_latency_ms: d.detection_latency_ms,
        })),
      }

      await Promise.all([
        createSale.mutateAsync(saleDto),
        detectionsService.create(detectionDto).catch((err) => {
          console.error('Failed to create detection audit logs:', err)
        }),
      ])

      return true
    },
  })

  return {
    confirm: confirmSale,
    isPending,
  }
}