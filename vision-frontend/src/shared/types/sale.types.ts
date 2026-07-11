import type { SaleDetail } from './sale-detail.types'

export type PaymentMethod = 'CASH' | 'CARD' | 'YAPE' | 'PLIN'

export interface Sale {
  id: string
  sale_date: string
  subtotal: number
  tax: number
  total: number
  total_items: number
  payment_method: PaymentMethod
  user_id: string
  created_at: string
  details?: SaleDetail[]
}

export interface SaleItem {
  product_id: string
  quantity: number
  unit_price: number
}

export interface CreateSaleDto {
  payment_method: PaymentMethod
  user_id: string
  items: SaleItem[]
}
