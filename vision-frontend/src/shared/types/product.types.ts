export interface Product {
  id: string
  sku: string
  name: string
  description: string
  category_id: string
  yolo_class: string
  price: number
  stock: number
  minimum_stock: number
  image_url: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CreateProductDto {
  sku: string
  name: string
  description?: string
  category_id?: string
  yolo_class?: string
  price?: number
  stock?: number
  minimum_stock?: number
  image_url?: string
  is_active?: boolean
}

export interface UpdateProductDto {
  sku?: string
  name?: string
  description?: string
  category_id?: string
  yolo_class?: string
  price?: number
  stock?: number
  minimum_stock?: number
  image_url?: string
  is_active?: boolean
}

export interface UploadImageResponse {
  upload_url: string
  image_url: string
}

export type StockStatus = 'ok' | 'low' | 'out'

export function getStockStatus(product: Product): StockStatus {
  if (product.stock <= 0) return 'out'
  if (product.stock <= product.minimum_stock) return 'low'
  return 'ok'
}
