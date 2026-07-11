export type MovementType = 'IN' | 'OUT'
export type ReferenceType = 'SALE' | 'ADJUSTMENT' | 'RETURN' | 'INITIAL'

export interface MovementDetail {
  product_id: string
  quantity: number
  unit_price: number
  subtotal: number
}

export interface InventoryMovement {
  id: string
  product_id?: string        // presente en ajustes manuales; ausente en ventas maestras
  user_id: string
  movement_type: MovementType
  quantity: number           // total items del movimiento
  reference_type: string
  reference_id: string
  details?: MovementDetail[] // presente en ventas; ausente en ajustes manuales
  created_at: string
}

export interface CreateInventoryMovementDto {
  product_id: string
  user_id?: string
  movement_type: MovementType
  quantity: number
  reference_type?: ReferenceType
  reference_id?: string
}
