export interface DetectionDetail {
  product_id: string
  detected_at: string
  tracking_id?: string
  confidence?: number
  detection_latency_ms?: number
}

// Registro unificado de sesión + productos detectados
export interface Detection {
  id: string
  operator_id: string
  camera_name: string
  started_at: string
  ended_at: string
  duration_seconds: number
  status: string
  details: DetectionDetail[]
  created_at: string
}

export interface CreateDetectionDto {
  operator_id: string
  camera_name: string
  started_at: string
  ended_at: string
  duration_seconds: number
  details: DetectionDetail[]
}

export interface YoloDetection {
  class_name: string
  confidence: number
  bbox: [number, number, number, number]
  tracking_id: string | null
}
