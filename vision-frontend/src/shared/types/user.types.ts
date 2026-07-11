export type UserRole = 'ADMIN' | 'OPERADOR'

export interface User {
  id: string
  username: string
  email: string
  role: UserRole
  is_active: boolean
  created_at: string
  updated_at: string
  last_login: string
}

export interface CreateUserDto {
  username: string
  email: string
  password_hash: string
  role?: UserRole
  is_active?: boolean
}

export interface UpdateUserDto {
  username?: string
  email?: string
  password_hash?: string
  role?: UserRole
  is_active?: boolean
  last_login?: string
}
