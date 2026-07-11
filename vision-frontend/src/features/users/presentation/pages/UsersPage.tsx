import { usePageTitle } from '@shared/hooks/usePageTitle'
import { useNavigate } from 'react-router-dom'
import { Plus, Eye } from 'lucide-react'
import { Button } from '@shared/components/Button/Button'
import { DataTable, type Column } from '@shared/components/DataTable/DataTable'
import { StatusBadge } from '@shared/components/Badge/StatusBadge'
import { ConfirmModal } from '@shared/components/ConfirmModal/ConfirmModal'
import { useConfirm } from '@shared/hooks/useConfirm'
import { useUsers, useUserMutations } from '../hooks/useUsers'
import type { User } from '@shared/types/user.types'
import { ROUTES } from '@core/constants/routes'
import { formatDateTime } from '@shared/utils/date.utils'
import styles from './UsersPage.module.scss'

export function UsersPage() {
  usePageTitle('Gestión de Usuarios')
  const navigate = useNavigate()
  const { data = [], isLoading } = useUsers()
  const { remove } = useUserMutations()
  const { confirm, confirmModalProps } = useConfirm()

  const handleDelete = async (user: User) => {
    const ok = await confirm({
      title: '¿Eliminar usuario?',
      message: `"${user.username}" será eliminado permanentemente.`,
      confirmLabel: 'Eliminar',
      variant: 'danger',
    })
    if (ok) remove.mutate(user.id)
  }

  const columns: Column<User>[] = [
    { key: 'username', header: 'Usuario', render: (r) => r.username },
    { key: 'email',    header: 'Email',   render: (r) => r.email },
    { key: 'role',     header: 'Rol',     render: (r) => (
        <span style={{ fontWeight: 600, color: r.role === 'ADMIN' ? '#f97316' : '#64748b' }}>{r.role}</span>
      ),
    },
    { key: 'status', header: 'Estado',        render: (r) => <StatusBadge status={r.is_active ? 'active' : 'inactive'} /> },
    { key: 'login',  header: 'Último acceso', render: (r) => r.last_login ? formatDateTime(r.last_login) : '—' },
    {
      key: 'actions', header: 'Acciones', width: '100px',
      render: (r) => (
        <div className={styles.actions}>
          <Button variant="glass" size="sm" icon={<Eye size={14} />} onClick={() => navigate(ROUTES.USER(r.id))}>
            Detalle
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <h2>Usuarios</h2>
        <Button icon={<Plus size={16} />} onClick={() => navigate(ROUTES.USER_NEW)}>
          Nuevo usuario
        </Button>
      </div>
      <DataTable columns={columns} data={data} loading={isLoading} keyExtractor={(r) => r.id}
        emptyTitle="Sin usuarios" emptyDescription="Crea el primer usuario del sistema."
      />
      <ConfirmModal {...confirmModalProps} loading={remove.isPending} />
    </div>
  )
}

