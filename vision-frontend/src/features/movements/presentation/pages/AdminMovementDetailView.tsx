import { ArrowLeft } from "lucide-react";
import { Button } from "@shared/components/Button/Button";
import type { InventoryMovement } from "@shared/types/inventory.types";
import type { Product } from "@shared/types/product.types";
import { formatCurrency } from "@shared/utils/currency.utils";
import { formatDateTime } from "@shared/utils/date.utils";
import styles from "./AdminMovementDetailView.module.scss";

const REFERENCE_LABELS: Record<string, string> = {
  SALE: "Venta",
  ADJUSTMENT: "Ajuste",
  RETURN: "Devolución",
  INITIAL: "Inicial",
};

interface Props {
  movement: InventoryMovement;
  products: Product[];
  onBack: () => void;
}

export function AdminMovementDetailView({ movement, products, onBack }: Props) {
  const details = movement.details ?? [];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Button variant="ghost" icon={<ArrowLeft size={16} />} onClick={onBack}>
          Volver
        </Button>
        <h2>Detalle de movimiento</h2>
      </div>

      <div className={styles.card}>
        <p className={styles.sectionTitle}>Resumen</p>
        <div className={styles.grid3}>
          <Field
            label="Tipo"
            value={movement.movement_type === "IN" ? "↑ Entrada" : "↓ Salida"}
          />
          <Field
            label="Referencia"
            value={
              REFERENCE_LABELS[movement.reference_type] ??
              movement.reference_type ??
              "—"
            }
          />
          <Field label="Fecha" value={formatDateTime(movement.created_at)} />
        </div>
        <div className={styles.grid2}>
          <Field label="Total ítems" value={String(movement.quantity)} />
          <Field label="ID referencia" value={movement.reference_id || "—"} mono />
        </div>
      </div>

      <div className={styles.card}>
        <p className={styles.sectionTitle}>Productos ({details.length})</p>
        {details.length === 0 ? (
          <p className={styles.noMovements}>Sin detalle de productos.</p>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Producto</th>
                  <th className={styles.th} style={{ textAlign: "right" }}>
                    Cantidad
                  </th>
                  <th className={styles.th} style={{ textAlign: "right" }}>
                    Precio unit.
                  </th>
                  <th className={styles.th} style={{ textAlign: "right" }}>
                    Subtotal
                  </th>
                </tr>
              </thead>
              <tbody>
                {details.map((d, i) => {
                  const name =
                    products.find((p) => p.id === d.product_id)?.name ??
                    d.product_id;
                  return (
                    <tr key={i} className={styles.tr}>
                      <td className={styles.td}>{name}</td>
                      <td className={styles.td} style={{ textAlign: "right" }}>
                        {d.quantity}
                      </td>
                      <td className={styles.td} style={{ textAlign: "right" }}>
                        {formatCurrency(d.unit_price)}
                      </td>
                      <td
                        className={styles.td}
                        style={{ textAlign: "right", fontWeight: 600 }}
                      >
                        {formatCurrency(d.subtotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      <span className={mono ? styles.valueMono : styles.value}>{value}</span>
    </div>
  );
}

