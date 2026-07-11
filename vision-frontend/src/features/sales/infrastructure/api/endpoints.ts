export const SALE_ENDPOINTS = {
  LIST: '/sales',
  CREATE: '/sales',
  GET_BY_ID: (id: string) => `/sales/${id}`,
} as const
