import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { categoriesRepository } from '../../infrastructure/repositories/categoriesRepository'
import { QUERY_KEYS } from '@shared/api'
import type { CreateCategoryDto, UpdateCategoryDto } from '@shared/types/category.types'

export function useCategories() {
  return useQuery({
    queryKey: QUERY_KEYS.CATEGORIES,
    queryFn: () => categoriesRepository.getAll(),
  })
}

export function useCategoryMutations() {
  const qc = useQueryClient()
  const invalidate = () => qc.invalidateQueries({ queryKey: QUERY_KEYS.CATEGORIES })

  const create = useMutation({
    mutationFn: (dto: CreateCategoryDto) => categoriesRepository.create(dto),
    onSuccess: () => { toast.success('Categoría creada'); invalidate() },
    onError: () => toast.error('Error al crear categoría'),
  })

  const update = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateCategoryDto }) =>
      categoriesRepository.update(id, dto),
    onSuccess: () => { toast.success('Categoría actualizada'); invalidate() },
    onError: () => toast.error('Error al actualizar categoría'),
  })

  const remove = useMutation({
    mutationFn: (id: string) => categoriesRepository.remove(id),
    onSuccess: () => { toast.success('Categoría eliminada'); invalidate() },
    onError: () => toast.error('Error al eliminar categoría'),
  })

  return { create, update, remove }
}

