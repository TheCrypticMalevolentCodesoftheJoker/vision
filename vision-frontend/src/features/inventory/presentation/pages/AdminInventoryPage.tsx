import { useState } from "react";
import { usePageTitle } from "@shared/hooks/usePageTitle";
import { DataTable, type Column } from "@shared/components/DataTable/DataTable";
import { StatusBadge } from "@shared/components/Badge/StatusBadge";
import { useProducts } from "@features/products/presentation/hooks/useProducts";
import { getStockStatus } from "@shared/types/product.types";
import type { Product } from "@shared/types/product.types";
import { formatCurrency } from "@shared/utils/currency.utils";
import { Button } from "@shared/components/Button/Button";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { InventoryAdjustmentModal } from "../components/InventoryAdjustmentModal";
import styles from "./InventoryPage.module.scss";

export function AdminInventoryPage() {
  usePageTitle("Gestión de Inventario — Admin");
  const { data: products = [], isLoading } = useProducts();
  const [openModal, setOpenModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [initialType, setInitialType] = useState<"IN" | "OUT">("IN");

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
    {
      key: "actions",
      header: "Ajuste manual",
      width: "200px",
      render: (r) => (
        <div className={styles.adjBtns}>
          <Button
            variant="glass"
            size="sm"
            icon={<ArrowUpRight size={13} style={{ color: "#22c55e" }} />}
            onClick={() => {
              setSelectedProduct(r);
              setInitialType("IN");
              setOpenModal(true);
            }}
          >
            Entrada
          </Button>
          <Button
            variant="glass"
            size="sm"
            icon={<ArrowDownRight size={13} style={{ color: "#ef4444" }} />}
            onClick={() => {
              setSelectedProduct(r);
              setInitialType("OUT");
              setOpenModal(true);
            }}
          >
            Salida
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <h2>Inventario</h2>
      </div>

      <DataTable
        columns={productColumns}
        data={products}
        loading={isLoading}
        keyExtractor={(r) => r.id}
        emptyTitle="Sin productos"
        emptyDescription="No hay productos en el inventario."
      />

      <InventoryAdjustmentModal
        open={openModal}
        products={products.filter((p) => p.is_active)}
        initialProduct={selectedProduct}
        initialType={initialType}
        onClose={() => {
          setOpenModal(false);
          setSelectedProduct(null);
        }}
      />
    </div>
  );
}

