import type { Sale, CreateSaleDto } from '@shared/types/sale.types'

export interface ISalesRepository {
  getAll(): Promise<Sale[]>
  getById(id: string): Promise<Sale>
  create(sale: CreateSaleDto): Promise<Sale>
}
