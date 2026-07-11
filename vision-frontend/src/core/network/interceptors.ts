import type { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { getStoredUser, refreshSession, signOut } from '@shared/api/auth'

let isRefreshing = false
let pendingQueue: Array<{
  resolve: (token: string) => void
  reject: (err: unknown) => void
}> = []

export function setupInterceptors(apiClient: any) {
  apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const user = getStoredUser()
    if (user?.idToken) {
      config.headers.Authorization = `Bearer ${user.idToken}`
    }
    return config
  })

  apiClient.interceptors.response.use(
    (response: any) => response,
    async (error: AxiosError) => {
      const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

      if (error.response?.status === 401 && !original._retry) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            pendingQueue.push({ resolve, reject })
          }).then((token) => {
            original.headers.Authorization = `Bearer ${token}`
            return apiClient(original)
          })
        }

        original._retry = true
        isRefreshing = true

        try {
          const newToken = await refreshSession()
          pendingQueue.forEach((p) => p.resolve(newToken))
          pendingQueue = []
          original.headers.Authorization = `Bearer ${newToken}`
          return apiClient(original)
        } catch {
          pendingQueue.forEach((p) => p.reject(error))
          pendingQueue = []
          signOut()
          window.location.href = '/login'
          return Promise.reject(error)
        } finally {
          isRefreshing = false
        }
      }

      return Promise.reject(error)
    }
  )
}
