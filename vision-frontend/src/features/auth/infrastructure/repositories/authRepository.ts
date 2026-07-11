import type { IAuthRepository } from '../../domain/repositories/authRepository.interface'
import type { LoginCredentials, LoginResult } from '@shared/types/auth.types'
import { login, signOut } from '@shared/api'

export class AuthRepository implements IAuthRepository {
  async login(credentials: LoginCredentials): Promise<LoginResult> {
    const user = await login(credentials)
    return { user }
  }

  logout(): void {
    signOut()
  }
}
