import type { Detection, CreateDetectionDto } from '@shared/types/detection.types'

export interface IDetectionsRepository {
  getAll(): Promise<Detection[]>
  getById(id: string): Promise<Detection>
  create(dto: CreateDetectionDto): Promise<Detection>
}
