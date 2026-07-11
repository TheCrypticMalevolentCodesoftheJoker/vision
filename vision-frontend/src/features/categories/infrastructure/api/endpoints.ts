export const CATEGORY_ENDPOINTS = {
  LIST: '/categories',
  CREATE: '/categories',
  GET_BY_ID: (id: string) => `/categories/${id}`,
  UPDATE: (id: string) => `/categories/${id}`,
  DELETE: (id: string) => `/categories/${id}`,
} as const
