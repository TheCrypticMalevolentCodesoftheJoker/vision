import { useNavigate } from "react-router-dom";
import { Plus, ShoppingCart, Eye, TrendingUp } from "lucide-react";
import { usePageTitle } from "@shared/hooks/usePageTitle";
import { Button } from "@shared/components/Button/Button";
import { DataTable, type Column } from "@shared/components/DataTable/DataTable";
import { useSales } from "../hooks/useSales";
import { ROUTES } from "@core/constants/routes";
import { formatCurrency } from "@shared/utils/currency.utils";
import { formatDateTime } from "@shared/utils/date.utils";
import type { Sale } from "@shared/types/sale.types";
import styles from "./OperatorSalesPage.module.scss";

const PAYMENT_LABELS: Record<string, string> = {
  CASH: "Efectivo",
  CARD: "Tarjeta",
  YAPE: "Yape",
  PLIN: "Plin",
};

export function OperatorSalesPage() {
  usePageTitle("Ventas");
  const navigate = useNavigate();
  const { data: sales = [], isLoading } = useSales();

  const today = new Date().toDateString();
  const todaySales = sales.filter(
    (s) => new Date(s.sale_date).toDateString() === today,
  );
  const todayTotal = todaySales.reduce((acc, s) => acc + s.total, 0);

  const columns: Column<Sale>[] = [
    {
      key: "date",
      header: "Fecha",
      render: (r) => formatDateTime(r.sale_date),
    },
    {
      key: "payment",
      header: "Pago",
      render: (r) => PAYMENT_LABELS[r.payment_method] ?? r.payment_method,
    },
    { key: "total", header: "Total", render: (r) => formatCurrency(r.total) },
    {
      key: "actions",
      header: "Acciones",
      width: "80px",
      render: (r) => (
        <Button
          variant="glass"
          size="sm"
          icon={<Eye size={13} />}
          onClick={(e) => {
            e.stopPropagation();
            navigate(ROUTES.SALE(r.id));
          }}
        >
          Ver
        </Button>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      {/* ── Header ── */}
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <h1 className={styles.title}>Ventas</h1>
        </div>
        <Button
          icon={<Plus size={16} />}
          size="lg"
          onClick={() => navigate(ROUTES.SALE_NEW)}
        >
          Nueva venta
        </Button>
      </div>

      {/* ── Stats ── */}
      <div className={styles.stats}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.orange}`}>
            <ShoppingCart size={20} />
          </div>
          <div className={styles.statBody}>
            <span className={styles.statValue}>{todaySales.length}</span>
            <span className={styles.statLabel}>Ventas hoy</span>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.green}`}>
            <TrendingUp size={20} />
          </div>
          <div className={styles.statBody}>
            <span className={styles.statValue}>
              {formatCurrency(todayTotal)}
            </span>
            <span className={styles.statLabel}>Total recaudado hoy</span>
          </div>
        </div>
      </div>

      {/* ── Tabla ── */}
      <div className={styles.section}>
        <p className={styles.sectionLabel}>Ventas de hoy</p>
        <DataTable
          columns={columns}
          data={todaySales}
          loading={isLoading}
          keyExtractor={(r) => r.id}
          emptyTitle="Sin ventas hoy"
          emptyDescription="Inicia una nueva venta para registrarla aquí."
        />
      </div>
    </div>
  );
}

