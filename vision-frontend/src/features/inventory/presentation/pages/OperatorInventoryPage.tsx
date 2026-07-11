import { usePageTitle } from "@shared/hooks/usePageTitle";
import { DataTable, type Column } from "@shared/components/DataTable/DataTable";
import { StatusBadge } from "@shared/components/Badge/StatusBadge";
import { useProducts } from "@features/products/presentation/hooks/useProducts";
import { getStockStatus } from "@shared/types/product.types";
import type { Product } from "@shared/types/product.types";
import { formatCurrency } from "@shared/utils/currency.utils";
import styles from "./OperatorInventoryPage.module.scss";

export function OperatorInventoryPage() {
  usePageTitle("Inventario — Operador");
  const { data: products = [], isLoading } = useProducts();

  const productColumns: Column<Product>[] = [
    { key: "name", header: "Producto", render: (r) => r.name },
    { key: "sku", header: "SKU", render: (r) => <code>{r.sku}</code> },
    {
      key: "stock",
      header: "Stock",
      render: (r) => (
        <div className={styles.stockCell}>
          <span className={styles.stockNum}>{r.stock}</span>
          <StatusBadge status={getStockStatus(r)} />
        </div>
      ),
    },
    { key: "min", header: "Mín.", render: (r) => r.minimum_stock },
    { key: "price", header: "Precio", render: (r) => formatCurrency(r.price) },
  ];

  return (
    <div className={styles.page}>
      <h2>Inventario</h2>
      <DataTable
        columns={productColumns}
        data={products}
        loading={isLoading}
        keyExtractor={(r) => r.id}
        emptyTitle="Sin productos"
        emptyDescription="No hay productos en el inventario."
      />
    </div>
  );
}

