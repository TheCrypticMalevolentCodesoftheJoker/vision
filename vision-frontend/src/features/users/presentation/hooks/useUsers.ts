import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { usersRepository } from '../../infrastructure/repositories/usersRepository'
import { QUERY_KEYS } from '@shared/api'
import type { CreateUserDto, UpdateUserDto } from '@shared/types/user.types'

export function useUsers() {
  return useQuery({
    queryKey: QUERY_KEYS.USERS,
    queryFn: () => usersRepository.getAll(),
  })
}

export function useUserMutations() {
  const qc = useQueryClient()
  const invalidate = () => qc.invalidateQueries({ queryKey: QUERY_KEYS.USERS })

  const create = useMutation({
    mutationFn: (dto: CreateUserDto) => usersRepository.create(dto),
    onSuccess: () => { toast.success('Usuario creado'); invalidate() },
    onError: (err: unknown) => {
      console.error('[create user]', err)
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error
      toast.error(msg ?? 'Error al crear usuario')
    },
  })

  const update = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateUserDto }) =>
      usersRepository.update(id, dto),
    onSuccess: () => { toast.success('Usuario actualizado'); invalidate() },
    onError: (err) => { console.error('[update user]', err); toast.error('Error al actualizar usuario') },
  })

  const remove = useMutation({
    mutationFn: (id: string) => usersRepository.remove(id),
    onSuccess: () => { toast.success('Usuario eliminado'); invalidate() },
    onError: (err) => { console.error('[remove user]', err); toast.error('Error al eliminar usuario') },
  })

  return { create, update, remove }
}

