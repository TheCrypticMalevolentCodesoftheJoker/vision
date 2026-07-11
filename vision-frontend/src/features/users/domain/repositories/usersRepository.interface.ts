import type { User, CreateUserDto, UpdateUserDto } from '@shared/types/user.types'

export interface IUsersRepository {
  getAll(): Promise<User[]>
  getById(id: string): Promise<User>
  create(dto: CreateUserDto): Promise<User>
  update(id: string, dto: UpdateUserDto): Promise<User>
  remove(id: string): Promise<void>
}
