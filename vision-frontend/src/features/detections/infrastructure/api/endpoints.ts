export const DETECTION_ENDPOINTS = {
  LIST: '/detections',
  GET_BY_ID: (id: string) => `/detections/${id}`,
  CREATE: '/detections',
} as const
