import type { IUsersRepository } from '../../domain/repositories/usersRepository.interface'
import type { User, CreateUserDto, UpdateUserDto } from '@shared/types/user.types'
import { apiClient } from '@core/network/apiClient'
import { USER_ENDPOINTS } from '../api/endpoints'

export class UsersRepository implements IUsersRepository {
  async getAll(): Promise<User[]> {
    const { data } = await apiClient.get<{ items: User[] } | User[]>(USER_ENDPOINTS.LIST)
    return Array.isArray(data) ? data : data.items
  }

  async getById(id: string): Promise<User> {
    const { data } = await apiClient.get<User>(USER_ENDPOINTS.GET_BY_ID(id))
    return data
  }

  async create(dto: CreateUserDto): Promise<User> {
    const { data } = await apiClient.post<User>(USER_ENDPOINTS.CREATE, dto)
    return data
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const { data } = await apiClient.put<User>(USER_ENDPOINTS.UPDATE(id), dto)
    return data
  }

  async remove(id: string): Promise<void> {
    await apiClient.delete(USER_ENDPOINTS.DELETE(id))
  }
}
export const usersRepository = new UsersRepository()
export default usersRepository
