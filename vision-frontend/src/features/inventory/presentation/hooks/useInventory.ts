import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import type { AxiosError } from 'axios'
import { inventoryRepository } from '../../infrastructure/repositories/inventoryRepository'
import { useAuthStore } from '@app/store/auth.store'
import { QUERY_KEYS } from '@shared/api'
import type { CreateInventoryMovementDto } from '@shared/types/inventory.types'

export function useInventoryMovements() {
  const user = useAuthStore((s) => s.user)
  const userId = user?.role === 'ADMIN' ? undefined : user?.id

  return useQuery({
    queryKey: userId ? [...QUERY_KEYS.INVENTORY_MOVEMENTS, userId] : QUERY_KEYS.INVENTORY_MOVEMENTS,
    queryFn: () => inventoryRepository.getAll(userId),
  })
}

export function useInventoryMutations() {
  const qc = useQueryClient()
  const user = useAuthStore((s) => s.user)

  const adjust = useMutation({
    mutationFn: (dto: CreateInventoryMovementDto) =>
      inventoryRepository.create({ ...dto, user_id: dto.user_id ?? user?.id }),
    onSuccess: () => {
      toast.success('Movimiento registrado')
      qc.invalidateQueries({ queryKey: QUERY_KEYS.INVENTORY_MOVEMENTS })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.PRODUCTS })
    },
    onError: (err: AxiosError<{ error?: string }>) => {
      const msg =
        err.response?.data?.error ??
        (err.message || 'Error al registrar movimiento')
      toast.error(msg)
    },
  })

  return { adjust }
}

