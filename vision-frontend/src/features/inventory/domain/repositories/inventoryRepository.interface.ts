import type { InventoryMovement, CreateInventoryMovementDto } from '@shared/types/inventory.types'

export interface IInventoryRepository {
  getAll(operatorId?: string): Promise<InventoryMovement[]>
  create(dto: CreateInventoryMovementDto): Promise<InventoryMovement>
}
