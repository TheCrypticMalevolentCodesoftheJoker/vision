import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuthStore } from '@app/store/auth.store'
import { ROUTES } from '@app/router/routes'
import type { LoginCredentials } from '@shared/types/auth.types'
import { AuthRepository } from '../../infrastructure/repositories/authRepository'
import { LoginUseCase } from '../../application/usecases/loginUseCase'

const authRepository = new AuthRepository()
const loginUseCase = new LoginUseCase(authRepository)

export function useLogin() {
  const setUser = useAuthStore((s) => s.setUser)
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (credentials: LoginCredentials) => loginUseCase.execute(credentials),
    onSuccess: ({ user }) => {
      setUser(user)
      navigate(ROUTES.DASHBOARD, { replace: true })
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Error al iniciar sesión')
    },
  })
}
