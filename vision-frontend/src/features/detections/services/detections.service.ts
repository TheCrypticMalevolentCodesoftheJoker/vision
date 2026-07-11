import { detectionsRepository } from '../infrastructure/repositories/detectionsRepository'

export const detectionsService = {
  getAll: () => detectionsRepository.getAll(),
  getById: (id: string) => detectionsRepository.getById(id),
  create: (dto: any) => detectionsRepository.create(dto),
}
