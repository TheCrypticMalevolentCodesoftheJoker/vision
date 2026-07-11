import type { LoginCredentials, LoginResult } from '@shared/types/auth.types'

export interface IAuthRepository {
  login(credentials: LoginCredentials): Promise<LoginResult>
  logout(): void
}
