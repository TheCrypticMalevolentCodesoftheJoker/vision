import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { usePageTitle } from "@shared/hooks/usePageTitle";
import { Button } from "@shared/components/Button/Button";
import { useSales, useSaleById } from "../hooks/useSales";
import { useProducts } from "@features/products/presentation/hooks/useProducts";
import { useAuthStore } from "@app/store/auth.store";
import { ROUTES } from "@core/constants/routes";
import { formatCurrency } from "@shared/utils/currency.utils";
import { formatDateTime } from "@shared/utils/date.utils";
import styles from "./SaleDetailPage.module.scss";

const PAYMENT_LABELS: Record<string, string> = {
  CASH: "Efectivo",
  CARD: "Tarjeta",
  YAPE: "Yape",
  PLIN: "Plin",
};

export function SaleDetailPage() {
  usePageTitle("Detalle de Venta");
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const backRoute =
    user?.role === "ADMIN" ? ROUTES.SALES : ROUTES.SALES;
  const { data: sales = [] } = useSales();
  const { data: full, isLoading } = useSaleById(id ?? null);
  const { data: products = [] } = useProducts();

  const sale = full ?? sales.find((s) => s.id === id);
  const details = full?.details ?? sale?.details ?? [];

  if (!sale) {
    return (
      <div className={styles.page}>
        <div className={styles.notFound}>Venta no encontrada.</div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Button
          variant="ghost"
          icon={<ArrowLeft size={16} />}
          onClick={() => navigate(backRoute)}
          className={styles.back}
        >
          Volver
        </Button>
        <h2 className={styles.title}>Detalle de venta</h2>
      </div>

      <div className={styles.card}>
        <p className={styles.sectionTitle}>Resumen</p>
        <div className={styles.grid3}>
          <Field
            label="Método de pago"
            value={PAYMENT_LABELS[sale.payment_method] ?? sale.payment_method}
          />
          <Field label="Total ítems" value={String(sale.total_items)} />
          <Field label="Fecha" value={formatDateTime(sale.sale_date)} />
        </div>
        <div className={styles.grid3}>
          <Field label="Subtotal" value={formatCurrency(sale.subtotal)} />
          <Field label="IGV (18%)" value={formatCurrency(sale.tax)} />
          <Field label="Total" value={formatCurrency(sale.total)} />
        </div>
        <Field label="ID" value={sale.id} mono />
      </div>

      <div className={styles.card}>
        <p className={styles.sectionTitle}>Ítems de la venta</p>
        {isLoading ? (
          <p className={styles.notFound}>Cargando detalles…</p>
        ) : details.length === 0 ? (
          <p className={styles.notFound}>Sin detalle de ítems disponible.</p>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Producto</th>
                  <th style={{ textAlign: "right" }}>Cantidad</th>
                  <th style={{ textAlign: "right" }}>Precio unit.</th>
                  <th style={{ textAlign: "right" }}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {details.map((d) => {
                  const name =
                    products.find((p) => p.id === d.product_id)?.name ??
                    d.product_id;
                  return (
                    <tr key={d.id}>
                      <td>{name}</td>
                      <td style={{ textAlign: "right" }}>{d.quantity}</td>
                      <td style={{ textAlign: "right" }}>
                        {formatCurrency(d.unit_price)}
                      </td>
                      <td style={{ textAlign: "right", fontWeight: 600 }}>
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

