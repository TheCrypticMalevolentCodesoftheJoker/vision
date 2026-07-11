import type { UserRole } from './user.types'

export interface AuthUser {
  id: string
  email: string
  username: string
  role: UserRole
  idToken: string
  accessToken: string
  refreshToken: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface LoginResult {
  user: AuthUser
}
