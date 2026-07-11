import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { productsRepository } from '../../infrastructure/repositories/productsRepository'
import { QUERY_KEYS } from '@shared/api'
import type { CreateProductDto, UpdateProductDto } from '@shared/types/product.types'

export function useProducts() {
  return useQuery({
    queryKey: QUERY_KEYS.PRODUCTS,
    queryFn: () => productsRepository.getAll(),
  })
}

export function useProductMutations() {
  const qc = useQueryClient()
  const invalidate = () => qc.invalidateQueries({ queryKey: QUERY_KEYS.PRODUCTS })

  const create = useMutation({
    mutationFn: (dto: CreateProductDto) => productsRepository.create(dto),
    onSuccess: () => { toast.success('Producto creado'); invalidate() },
    onError: () => toast.error('Error al crear producto'),
  })

  const update = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateProductDto }) =>
      productsRepository.update(id, dto),
    onSuccess: () => { toast.success('Producto actualizado'); invalidate() },
    onError: () => toast.error('Error al actualizar producto'),
  })

  const remove = useMutation({
    mutationFn: (id: string) => productsRepository.remove(id),
    onSuccess: () => { toast.success('Producto eliminado'); invalidate() },
    onError: () => toast.error('Error al eliminar producto'),
  })

  return { create, update, remove }
}

