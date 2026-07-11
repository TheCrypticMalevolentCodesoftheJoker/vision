import { useState } from 'react'
import type { SaleItem } from '@shared/types/sale.types'

export function useSaleCart() {
  const [items, setItems] = useState<SaleItem[]>([])

  const addItem = (newItem: SaleItem) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.product_id === newItem.product_id)
      if (existing) {
        return prev.map((item) =>
          item.product_id === newItem.product_id
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        )
      }
      return [...prev, newItem]
    })
  }

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.product_id !== productId))
  }

  const updateQty = (productId: string, quantity: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.product_id === productId ? { ...item, quantity } : item
      )
    )
  }

  const clear = () => {
    setItems([])
  }

  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0)
  const tax = subtotal * 0.18
  const total = subtotal + tax

  return {
    items,
    addItem,
    removeItem,
    updateQty,
    clear,
    subtotal,
    tax,
    total,
  }
}
