import { usePageTitle } from '@shared/hooks/usePageTitle'
import { useNavigate } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@shared/components/Button/Button'
import { DataTable, type Column } from '@shared/components/DataTable/DataTable'
import { StatusBadge } from '@shared/components/Badge/StatusBadge'
import { detectionsService } from '../../services/detections.service'
import { formatDateTime } from '@shared/utils/date.utils'
import { ROUTES } from '@core/constants/routes'
import { QUERY_KEYS } from '@shared/api'
import type { Detection } from '@shared/types/detection.types'
import styles from './DetectionPage.module.scss'

export function DetectionPage() {
  usePageTitle('Detecciones')
  const navigate = useNavigate()

  const { data = [], isLoading } = useQuery({
    queryKey: QUERY_KEYS.DETECTIONS,
    queryFn: detectionsService.getAll,
  })

  const sorted = [...data].sort(
    (a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime()
  )

  const columns: Column<Detection>[] = [
    { key: 'date',     header: 'Fecha',    render: (r) => formatDateTime(r.started_at) },
    { key: 'camera',   header: 'Cámara',   render: (r) => r.camera_name },
    { key: 'products', header: 'Productos', render: (r) => r.details?.length ?? 0 },
    { key: 'duration', header: 'Duración', render: (r) => r.duration_seconds ? `${r.duration_seconds}s` : '—' },
    { key: 'status',   header: 'Estado',   render: (r) => <StatusBadge status={r.status as any} /> },
    {
      key: 'actions', header: 'Acciones', width: '90px',
      render: (r) => (
        <Button variant="glass" size="sm" icon={<Eye size={14} />} onClick={() => navigate(ROUTES.DETECTION(r.id))}>
          Detalle
        </Button>
      ),
    },
  ]

  return (
    <div className={styles.page}>
      <h2>Detecciones</h2>
      <DataTable
        columns={columns}
        data={sorted}
        loading={isLoading}
        keyExtractor={(r) => r.id}
        emptyTitle="Sin detecciones"
        emptyDescription="Aún no se han registrado sesiones de detección."
      />
    </div>
  )
}

