import type { ISalesRepository } from '../../domain/repositories/salesRepository.interface'
import type { Sale, CreateSaleDto } from '@shared/types/sale.types'
import { apiClient } from '@core/network/apiClient'
import { SALE_ENDPOINTS } from '../api/endpoints'

export class SalesRepository implements ISalesRepository {
  async getAll(userId?: string): Promise<Sale[]> {
    const url = userId ? `${SALE_ENDPOINTS.LIST}?user_id=${userId}` : SALE_ENDPOINTS.LIST
    const { data } = await apiClient.get<{ items: Sale[]; next_cursor: string | null } | Sale[]>(url)
    return Array.isArray(data) ? data : data.items
  }

  async getById(id: string): Promise<Sale> {
    const { data } = await apiClient.get<Sale>(SALE_ENDPOINTS.GET_BY_ID(id))
    return data
  }

  async create(sale: CreateSaleDto): Promise<Sale> {
    const { data } = await apiClient.post<Sale>(SALE_ENDPOINTS.CREATE, sale)
    return data
  }
}
