import { create } from 'zustand'
import type { AuthUser } from '@shared/types/auth.types'
import { signOut, getStoredUser } from '@shared/api'

interface AuthState {
  user: AuthUser | null
  isAuthenticated: boolean
  setUser: (user: AuthUser) => void
  logout: () => void
  hydrate: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: true }),

  logout: () => {
    signOut()
    set({ user: null, isAuthenticated: false })
  },

  hydrate: () => {
    const stored = getStoredUser()
    if (stored) {
      set({ user: stored, isAuthenticated: true })
    }
  },
}))
