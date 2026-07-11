import { usePageTitle } from '@shared/hooks/usePageTitle'
import { useNavigate } from 'react-router-dom'
import { Plus, Eye } from 'lucide-react'
import { Button } from '@shared/components/Button/Button'
import { DataTable, type Column } from '@shared/components/DataTable/DataTable'
import { StatusBadge } from '@shared/components/Badge/StatusBadge'
import { ConfirmModal } from '@shared/components/ConfirmModal/ConfirmModal'
import { useConfirm } from '@shared/hooks/useConfirm'
import { useProducts, useProductMutations } from '../hooks/useProducts'
import type { Product } from '@shared/types/product.types'
import { getStockStatus } from '@shared/types/product.types'
import { ROUTES } from '@core/constants/routes'
import { formatCurrency } from '@shared/utils/currency.utils'
import styles from './ProductsPage.module.scss'

export function ProductsPage() {
  usePageTitle('Gestión de Productos')
  const navigate = useNavigate()
  const { data = [], isLoading } = useProducts()
  const { remove } = useProductMutations()
  const { confirm, confirmModalProps } = useConfirm()

  const handleDelete = async (product: Product) => {
    const ok = await confirm({
      title: '¿Eliminar producto?',
      message: `"${product.name}" (${product.sku}) será eliminado permanentemente.`,
      confirmLabel: 'Eliminar',
      variant: 'danger',
    })
    if (ok) remove.mutate(product.id)
  }

  const columns: Column<Product>[] = [
    {
      key: 'img', header: '', width: '48px',
      render: (r) => r.image_url
        ? <img src={r.image_url} className={styles.thumb} alt={r.name} />
        : <div className={styles.noImg} />,
    },
    { key: 'sku',   header: 'SKU',    render: (r) => <code className={styles.sku}>{r.sku}</code> },
    { key: 'name',  header: 'Nombre', render: (r) => r.name },
    { key: 'price', header: 'Precio', render: (r) => formatCurrency(r.price) },
    { key: 'stock', header: 'Stock',  render: (r) => (
        <div className={styles.stockCell}>
          <span>{r.stock}</span>
          <StatusBadge status={getStockStatus(r)} />
        </div>
      ),
    },
    { key: 'status', header: 'Estado', render: (r) => <StatusBadge status={r.is_active ? 'active' : 'inactive'} /> },
    {
      key: 'actions', header: 'Acciones', width: '100px',
      render: (r) => (
        <div className={styles.actions}>
          <Button variant="glass" size="sm" icon={<Eye size={14} />} onClick={() => navigate(ROUTES.PRODUCT(r.id))}>
            Detalle
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <h2>Productos</h2>
        <Button icon={<Plus size={16} />} onClick={() => navigate(ROUTES.PRODUCT_NEW)}>
          Nuevo producto
        </Button>
      </div>
      <DataTable columns={columns} data={data} loading={isLoading} keyExtractor={(r) => r.id}
        emptyTitle="Sin productos" emptyDescription="Agrega tu primer producto al inventario."
      />
      <ConfirmModal {...confirmModalProps} loading={remove.isPending} />
    </div>
  )
}

