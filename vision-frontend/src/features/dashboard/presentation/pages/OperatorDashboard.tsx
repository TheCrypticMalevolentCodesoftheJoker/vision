import { useMemo } from "react";
import { useProducts } from "@features/products/presentation/hooks/useProducts";
import { useSales } from "@features/sales/presentation/hooks/useSales";
import { useAuthStore } from "@app/store/auth.store";
import { DashboardView } from "@shared/components/DashboardView/DashboardView";

export function OperatorDashboard() {
  const user = useAuthStore((s) => s.user);
  const { data: products = [] } = useProducts();
  const { data: sales = [] } = useSales();

  const mySales = useMemo(
    () => sales.filter((s) => s.user_id === user?.id),
    [sales, user?.id],
  );

  return (
    <DashboardView
      sales={mySales}
      products={products}
      title="Mi Rendimiento"
      labels={{
        transactions: "Mis ventas",
        transactionsTrend: "Activo ahora",
        revenue: "Recaudado",
        revenueTrend: "En progreso",
      }}
    />
  );
}

