import type { ICategoriesRepository } from '../../domain/repositories/categoriesRepository.interface'
import type { Category, CreateCategoryDto, UpdateCategoryDto } from '@shared/types/category.types'
import { apiClient } from '@core/network/apiClient'
import { CATEGORY_ENDPOINTS } from '../api/endpoints'

export class CategoriesRepository implements ICategoriesRepository {
  async getAll(): Promise<Category[]> {
    const { data } = await apiClient.get<{ items: Category[] } | Category[]>(CATEGORY_ENDPOINTS.LIST)
    return Array.isArray(data) ? data : data.items
  }

  async getById(id: string): Promise<Category> {
    const { data } = await apiClient.get<Category>(CATEGORY_ENDPOINTS.GET_BY_ID(id))
    return data
  }

  async create(dto: CreateCategoryDto): Promise<Category> {
    const { data } = await apiClient.post<Category>(CATEGORY_ENDPOINTS.CREATE, dto)
    return data
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
    const { data } = await apiClient.put<Category>(CATEGORY_ENDPOINTS.UPDATE(id), dto)
    return data
  }

  async remove(id: string): Promise<void> {
    await apiClient.delete(CATEGORY_ENDPOINTS.DELETE(id))
  }
}
export const categoriesRepository = new CategoriesRepository()
