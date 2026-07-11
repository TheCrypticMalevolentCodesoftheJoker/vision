export const QUERY_KEYS = {
  USERS: ['users'] as const,
  USER: (id: string) => ['users', id] as const,
  CATEGORIES: ['categories'] as const,
  CATEGORY: (id: string) => ['categories', id] as const,
  PRODUCTS: ['products'] as const,
  PRODUCT: (id: string) => ['products', id] as const,
  DETECTIONS: ['detections'] as const,
  DETECTION: (id: string) => ['detections', id] as const,
  INVENTORY_MOVEMENTS: ['inventory-movements'] as const,
  SALES: ['sales'] as const,
  SALE: (id: string) => ['sales', id] as const,
} as const
