export const PRODUCT_ENDPOINTS = {
  LIST: '/products',
  CREATE: '/products',
  GET_BY_ID: (id: string) => `/products/${id}`,
  UPDATE: (id: string) => `/products/${id}`,
  DELETE: (id: string) => `/products/${id}`,
} as const
