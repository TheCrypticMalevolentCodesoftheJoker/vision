import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { SalesRepository } from '../../infrastructure/repositories/salesRepository'
import { useAuthStore } from '@app/store/auth.store'
import { QUERY_KEYS } from '@shared/api'
import type { CreateSaleDto } from '@shared/types/sale.types'

const salesRepo = new SalesRepository()

export function useSales() {
  const user = useAuthStore((s) => s.user)
  const userId = user?.role === 'ADMIN' ? undefined : user?.id

  return useQuery({
    queryKey: userId ? [...QUERY_KEYS.SALES, userId] : QUERY_KEYS.SALES,
    queryFn: () => salesRepo.getAll(userId),
  })
}

export function useSaleById(id: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.SALE(id ?? ''),
    queryFn: () => salesRepo.getById(id!),
    enabled: !!id,
  })
}

export function useCreateSale() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (dto: CreateSaleDto) => salesRepo.create(dto),
    onSuccess: () => {
      toast.success('Venta registrada')
      qc.invalidateQueries({ queryKey: QUERY_KEYS.SALES })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.PRODUCTS })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.INVENTORY_MOVEMENTS })
    },
    onError: (e: Error) => toast.error(e.message || 'Error al registrar venta'),
  })
}
