import type { IInventoryRepository } from '../../domain/repositories/inventoryRepository.interface'
import type { InventoryMovement, CreateInventoryMovementDto } from '@shared/types/inventory.types'
import { apiClient } from '@core/network/apiClient'
import { INVENTORY_ENDPOINTS } from '../api/endpoints'

export class InventoryRepository implements IInventoryRepository {
  async getAll(operatorId?: string): Promise<InventoryMovement[]> {
    const url = operatorId
      ? `${INVENTORY_ENDPOINTS.MOVEMENTS}?user_id=${operatorId}`
      : INVENTORY_ENDPOINTS.MOVEMENTS
    const { data } = await apiClient.get<{ items: InventoryMovement[] } | InventoryMovement[]>(url)
    return Array.isArray(data) ? data : data.items
  }

  async create(dto: CreateInventoryMovementDto): Promise<InventoryMovement> {
    const { data } = await apiClient.post<InventoryMovement>(INVENTORY_ENDPOINTS.MOVEMENTS, dto)
    return data
  }
}
export const inventoryRepository = new InventoryRepository()
export default inventoryRepository
