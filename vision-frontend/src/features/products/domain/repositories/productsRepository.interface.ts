import type { Product, CreateProductDto, UpdateProductDto, UploadImageResponse } from '@shared/types/product.types'

export interface IProductsRepository {
  getAll(): Promise<Product[]>
  getById(id: string): Promise<Product>
  create(dto: CreateProductDto): Promise<Product>
  update(id: string, dto: UpdateProductDto): Promise<Product>
  remove(id: string): Promise<void>
  getUploadUrl(filename: string, contentType: string): Promise<UploadImageResponse>
  uploadImageToS3(uploadUrl: string, file: File): Promise<void>
}
