import type { IProductsRepository } from '../../domain/repositories/productsRepository.interface'
import type { Product, CreateProductDto, UpdateProductDto, UploadImageResponse } from '@shared/types/product.types'
import { apiClient } from '@core/network/apiClient'
import { PRODUCT_ENDPOINTS } from '../api/endpoints'

export class ProductsRepository implements IProductsRepository {
  async getAll(): Promise<Product[]> {
    const { data } = await apiClient.get<{ items: Product[] } | Product[]>(PRODUCT_ENDPOINTS.LIST)
    return Array.isArray(data) ? data : data.items
  }

  async getById(id: string): Promise<Product> {
    const { data } = await apiClient.get<Product>(PRODUCT_ENDPOINTS.GET_BY_ID(id))
    return data
  }

  async create(dto: CreateProductDto): Promise<Product> {
    const { data } = await apiClient.post<Product>(PRODUCT_ENDPOINTS.CREATE, dto)
    return data
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    const { data } = await apiClient.put<Product>(PRODUCT_ENDPOINTS.UPDATE(id), dto)
    return data
  }

  async remove(id: string): Promise<void> {
    await apiClient.delete(PRODUCT_ENDPOINTS.DELETE(id))
  }

  async getUploadUrl(filename: string, contentType: string): Promise<UploadImageResponse> {
    const { data } = await apiClient.post<UploadImageResponse>(
      '/products/upload-image',
      { filename, contentType }
    )
    return data
  }

  async uploadImageToS3(uploadUrl: string, file: File): Promise<void> {
    await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type },
      body: file,
    })
  }
}
export const productsRepository = new ProductsRepository()
export default productsRepository
