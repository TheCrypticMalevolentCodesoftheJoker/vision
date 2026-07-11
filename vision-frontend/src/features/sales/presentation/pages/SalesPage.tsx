import { usePageTitle } from '@shared/hooks/usePageTitle'
import { useNavigate } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { Button } from '@shared/components/Button/Button'
import { DataTable, type Column } from '@shared/components/DataTable/DataTable'
import { useSales } from '../hooks/useSales'
import type { Sale } from '@shared/types/sale.types'
import { ROUTES } from '@core/constants/routes'
import { formatCurrency } from '@shared/utils/currency.utils'
import { formatDateTime } from '@shared/utils/date.utils'
import styles from './SalesPage.module.scss'

const PAYMENT_LABELS: Record<string, string> = {
  CASH: 'Efectivo',
  CARD: 'Tarjeta',
  YAPE: 'Yape',
  PLIN: 'Plin',
}

export function SalesPage() {
  usePageTitle('Gestión de Ventas')
  const navigate = useNavigate()
  const { data = [], isLoading } = useSales()

  const columns: Column<Sale>[] = [
    { key: 'date',    header: 'Fecha',    render: (r) => formatDateTime(r.sale_date) },
    { key: 'items',   header: 'Ítems',   render: (r) => r.total_items },
    { key: 'total',   header: 'Total',   render: (r) => <strong>{formatCurrency(r.total)}</strong> },
    { key: 'payment', header: 'Pago',    render: (r) => PAYMENT_LABELS[r.payment_method] ?? r.payment_method },
    {
      key: 'actions', header: 'Acciones', width: '90px',
      render: (r) => (
        <Button variant="glass" size="sm" icon={<Eye size={14} />} onClick={() => navigate(ROUTES.SALE(r.id))}>
          Detalle
        </Button>
      ),
    },
  ]

  const sorted = [...data].sort((a, b) =>
    new Date(b.sale_date).getTime() - new Date(a.sale_date).getTime()
  )

  return (
    <div className={styles.page}>
      <h2>Ventas</h2>
      <DataTable columns={columns} data={sorted} loading={isLoading} keyExtractor={(r) => r.id}
        emptyTitle="Sin ventas" emptyDescription="Aún no se ha registrado ninguna venta."
      />
    </div>
  )
}

