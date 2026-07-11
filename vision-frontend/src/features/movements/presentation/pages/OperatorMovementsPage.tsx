import { useState } from "react";
import { usePageTitle } from "@shared/hooks/usePageTitle";
import { Eye } from "lucide-react";
import { Button } from "@shared/components/Button/Button";
import { DataTable, type Column } from "@shared/components/DataTable/DataTable";
import { useProducts } from "@features/products/presentation/hooks/useProducts";
import { useInventoryMovements } from "@features/inventory/presentation/hooks/useInventory";
import type { InventoryMovement } from "@shared/types/inventory.types";
import { formatDateTime } from "@shared/utils/date.utils";
import { MovementDetailView } from "./MovementDetailView";
import styles from "./OperatorMovementsPage.module.scss";

const REFERENCE_LABELS: Record<string, string> = {
  SALE: "Venta",
  ADJUSTMENT: "Ajuste",
  RETURN: "Devolución",
  INITIAL: "Inicial",
};

export function OperatorMovementsPage() {
  usePageTitle("Mis Movimientos — Operador");
  const { data: products = [] } = useProducts();
  const { data: movements = [], isLoading } = useInventoryMovements();
  const [selected, setSelected] = useState<InventoryMovement | null>(null);

  const movColumns: Column<InventoryMovement>[] = [
    {
      key: "type",
      header: "Tipo",
      render: (r) => (
        <span className={r.movement_type === "IN" ? styles.in : styles.out}>
          {r.movement_type === "IN" ? "↑ Entrada" : "↓ Salida"}
        </span>
      ),
    },
    {
      key: "products",
      header: "Productos",
      render: (r) => {
        if (r.details && r.details.length > 0) {
          return (
            <span className={styles.productList}>
              {r.details
                .map((d) => {
                  const name =
                    products.find((p) => p.id === d.product_id)?.name ?? "—";
                  return name;
                })
                .join(", ")}
            </span>
          );
        }
        const name = r.product_id
          ? (products.find((p) => p.id === r.product_id)?.name ?? "—")
          : "—";
        return <span>{name}</span>;
      },
    },
    {
      key: "qty",
      header: "Cantidad",
      render: (r) => r.quantity,
    },
    {
      key: "ref",
      header: "Referencia",
      render: (r) =>
        REFERENCE_LABELS[r.reference_type] ?? r.reference_type ?? "—",
    },
    {
      key: "created",
      header: "Fecha",
      render: (r) => formatDateTime(r.created_at),
    },
    {
      key: "actions",
      header: "Acciones",
      width: "120px",
      render: (r) => (
        <div className={styles.adjBtns}>
          <Button
            variant="glass"
            size="sm"
            icon={<Eye size={13} />}
            onClick={() => setSelected(r)}
          >
            Ver
          </Button>
        </div>
      ),
    },
  ];

  if (selected) {
    return (
      <MovementDetailView
        movement={selected}
        products={products}
        onBack={() => setSelected(null)}
      />
    );
  }

  return (
    <div className={styles.page}>
      <h2>Movimientos</h2>
      <DataTable
        columns={movColumns}
        data={movements.slice().reverse()}
        loading={isLoading}
        keyExtractor={(r) => r.id}
        emptyTitle="Sin movimientos"
        emptyDescription="No has realizado movimientos de inventario recientemente."
      />
    </div>
  );
}

