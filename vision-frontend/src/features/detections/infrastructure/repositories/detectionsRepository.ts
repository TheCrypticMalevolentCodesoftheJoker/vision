import type { IDetectionsRepository } from '../../domain/repositories/detectionsRepository.interface'
import type { Detection, CreateDetectionDto } from '@shared/types/detection.types'
import { apiClient } from '@core/network/apiClient'
import { DETECTION_ENDPOINTS } from '../api/endpoints'

export class DetectionsRepository implements IDetectionsRepository {
  async getAll(): Promise<Detection[]> {
    const { data } = await apiClient.get<{ items: Detection[] } | Detection[]>(DETECTION_ENDPOINTS.LIST)
    return Array.isArray(data) ? data : data.items
  }

  async getById(id: string): Promise<Detection> {
    const { data } = await apiClient.get<Detection>(DETECTION_ENDPOINTS.GET_BY_ID(id))
    return data
  }

  async create(dto: CreateDetectionDto): Promise<Detection> {
    const { data } = await apiClient.post<Detection>(DETECTION_ENDPOINTS.CREATE, dto)
    return data
  }
}
export const detectionsRepository = new DetectionsRepository()
export default detectionsRepository
