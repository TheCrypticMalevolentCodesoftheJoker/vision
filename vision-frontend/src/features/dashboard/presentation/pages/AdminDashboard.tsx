import { useProducts } from "@features/products/presentation/hooks/useProducts";
import { useSales } from "@features/sales/presentation/hooks/useSales";
import { DashboardView } from "@shared/components/DashboardView/DashboardView";

export function AdminDashboard() {
  const { data: products = [] } = useProducts();
  const { data: sales = [] } = useSales();

  return (
    <DashboardView
      sales={sales}
      products={products}
      title="Dashboard"
      labels={{
        transactions: "Ventas",
        transactionsTrend: "Transacciones",
        revenue: "Ingresos",
        revenueTrend: "Recaudado",
      }}
    />
  );
}

