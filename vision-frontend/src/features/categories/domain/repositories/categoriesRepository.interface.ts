import type { Category, CreateCategoryDto, UpdateCategoryDto } from '@shared/types/category.types'

export interface ICategoriesRepository {
  getAll(): Promise<Category[]>
  getById(id: string): Promise<Category>
  create(dto: CreateCategoryDto): Promise<Category>
  update(id: string, dto: UpdateCategoryDto): Promise<Category>
  remove(id: string): Promise<void>
}
