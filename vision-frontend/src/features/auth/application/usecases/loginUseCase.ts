import type { IAuthRepository } from '../../domain/repositories/authRepository.interface'
import type { LoginCredentials, LoginResult } from '@shared/types/auth.types'

export class LoginUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(credentials: LoginCredentials): Promise<LoginResult> {
    return this.authRepository.login(credentials)
  }
}
