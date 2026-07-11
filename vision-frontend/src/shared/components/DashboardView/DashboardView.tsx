import { useState, useMemo, useId } from "react";
import { Card } from "@shared/components/Card/Card";
import { getStockStatus } from "@shared/types/product.types";
import { formatCurrency } from "@shared/utils/currency.utils";
import type { Sale } from "@shared/types/sale.types";
import type { Product } from "@shared/types/product.types";
import {
  ShoppingCart,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  ArrowUpRight,
  Package,
  Activity,
  Award,
} from "lucide-react";
import styles from "./Dashboard.module.scss";

interface Labels {
  transactions: string;
  transactionsTrend: string;
  revenue: string;
  revenueTrend: string;
}

interface Props {
  sales: Sale[];
  products: Product[];
  title: string;
  labels: Labels;
}

function getBezierPath(pts: { x: number; y: number }[]) {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const curr = pts[i];
    const next = pts[i + 1];
    const cpX1 = curr.x + (next.x - curr.x) / 3;
    const cpY1 = curr.y;
    const cpX2 = curr.x + (2 * (next.x - curr.x)) / 3;
    const cpY2 = next.y;
    d += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${next.x} ${next.y}`;
  }
  return d;
}

export function DashboardView({ sales, products, title, labels }: Props) {
  const uid = useId();
  const gradId = `salesGrad-${uid}`;
  const glowId = `glow-${uid}`;

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const getFilterLabel = () => {
    if (startDate && endDate) return `del ${startDate} al ${endDate}`;
    if (startDate) return `desde ${startDate}`;
    if (endDate) return `hasta ${endDate}`;
    return "hoy";
  };

  const filteredSales = useMemo(() => {
    return sales.filter((s) => {
      const d = new Date(s.sale_date);
      if (startDate && endDate)
        return d >= new Date(startDate + "T00:00:00") && d <= new Date(endDate + "T23:59:59");
      if (startDate) return d >= new Date(startDate + "T00:00:00");
      if (endDate) return d <= new Date(endDate + "T23:59:59");
      return d.toDateString() === new Date().toDateString();
    });
  }, [sales, startDate, endDate]);

  const lowStock = useMemo(
    () => products.filter((p) => getStockStatus(p) !== "ok" && p.is_active),
    [products],
  );

  const totalRevenue = useMemo(
    () => filteredSales.reduce((acc, s) => acc + s.total, 0),
    [filteredSales],
  );
  const totalTransactions = filteredSales.length;
  const averageTicket = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;
  const itemsSold = useMemo(
    () => filteredSales.reduce((acc, s) => acc + s.total_items, 0),
    [filteredSales],
  );

  const { points, linePath, areaPath } = useMemo(() => {
    let start = new Date();
    let end = new Date();
    if (startDate && endDate) {
      start = new Date(startDate + "T00:00:00");
      end = new Date(endDate + "T23:59:59");
    } else if (startDate) {
      start = new Date(startDate + "T00:00:00");
      end = new Date();
    } else if (endDate) {
      end = new Date(endDate + "T23:59:59");
      start = new Date(end);
      start.setDate(start.getDate() - 6);
    } else {
      start = new Date();
      start.setDate(start.getDate() - 6);
    }

    const days: { label: string; dateStr: string }[] = [];
    let curr = new Date(start);
    let limit = 0;
    while (curr <= end && limit < 31) {
      days.push({
        label: curr.toLocaleDateString("es-ES", { weekday: "short", day: "numeric" }),
        dateStr: curr.toDateString(),
      });
      curr.setDate(curr.getDate() + 1);
      limit++;
    }

    const salesByDay = days.map((day) => {
      const dayTotal = sales
        .filter((s) => new Date(s.sale_date).toDateString() === day.dateStr)
        .reduce((sum, s) => sum + s.total, 0);
      return { label: day.label, total: dayTotal };
    });

    const maxSales = Math.max(...salesByDay.map((d) => d.total), 100);
    const pts = salesByDay.map((d, index) => {
      const totalDays = salesByDay.length;
      const x = totalDays > 1 ? 50 + (index * 400) / (totalDays - 1) : 250;
      const y = 140 - (d.total / maxSales) * 100;
      return { x, y, label: d.label, total: d.total };
    });

    const lp = getBezierPath(pts);
    const ap =
      pts.length > 0
        ? `${lp} L ${pts[pts.length - 1].x} 140 L ${pts[0].x} 140 Z`
        : "";

    return { points: pts, linePath: lp, areaPath: ap };
  }, [sales, startDate, endDate]);

  const donutSlices = useMemo(() => {
    const paymentTotals = { CASH: 0, CARD: 0, YAPE: 0, PLIN: 0 };
    filteredSales.forEach((s) => {
      const method = s.payment_method as keyof typeof paymentTotals;
      if (method in paymentTotals) paymentTotals[method] += s.total;
    });
    const totalPaymentRevenue = Object.values(paymentTotals).reduce((a, b) => a + b, 0);
    const paymentColors = { CASH: "#10b981", CARD: "#3b82f6", YAPE: "#8b5cf6", PLIN: "#06b6d4" };
    const paymentLabels = { CASH: "Efectivo", CARD: "Tarjeta", YAPE: "Yape", PLIN: "Plin" };
    let currentOffset = 0;
    const slices = Object.entries(paymentTotals).map(([method, amount]) => {
      const percentage = totalPaymentRevenue > 0 ? (amount / totalPaymentRevenue) * 100 : 0;
      const dashArray = `${(percentage * 219.9) / 100} 219.9`;
      const dashOffset = -currentOffset;
      currentOffset += (percentage * 219.9) / 100;
      return {
        method,
        amount,
        percentage,
        dashArray,
        dashOffset,
        color: paymentColors[method as keyof typeof paymentColors] || "#64748b",
        label: paymentLabels[method as keyof typeof paymentLabels] || method,
      };
    });
    return { slices, totalPaymentRevenue };
  }, [filteredSales]);

  const topProducts = useMemo(() => {
    const productQuantities: Record<string, number> = {};
    filteredSales.forEach((s) => {
      s.details?.forEach((d) => {
        productQuantities[d.product_id] = (productQuantities[d.product_id] || 0) + d.quantity;
      });
    });
    const list = Object.entries(productQuantities)
      .map(([id, qty]) => {
        const prod = products.find((p) => p.id === id);
        return { id, qty, name: prod?.name ?? "Producto", price: prod?.price ?? 0 };
      })
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 4);
    const maxQty = list.length > 0 ? Math.max(...list.map((p) => p.qty)) : 1;
    return { list, maxQty };
  }, [filteredSales, products]);

  const filterLabel = getFilterLabel();

  return (
    <div className={styles.page}>
      <div className={styles.filterBar}>
        <div className={styles.pageTitleWrapper}>
          <h2 className={styles.pageTitle}>{title}</h2>
        </div>
        <div className={styles.filterControls}>
          <div className={styles.customDateRange}>
            <div className={styles.inputGroup}>
              <span>Desde:</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={styles.dateInput}
              />
            </div>
            <div className={styles.inputGroup}>
              <span>Hasta:</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={styles.dateInput}
              />
            </div>
            {(startDate || endDate) && (
              <button
                className={styles.clearBtn}
                onClick={() => { setStartDate(""); setEndDate(""); }}
              >
                Limpiar Filtros
              </button>
            )}
          </div>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ "--icon-color": "#10b981" } as React.CSSProperties}>
            <div className={styles.statIconGlow} />
            <ShoppingCart size={22} className={styles.statIcon} />
          </div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{totalTransactions}</div>
            <div className={styles.statLabel}>{labels.transactions} {filterLabel}</div>
            <div className={styles.statTrend} style={{ color: "#10b981" }}>
              <ArrowUpRight size={14} />
              <span>{labels.transactionsTrend}</span>
            </div>
          </div>
        </Card>

        <Card className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ "--icon-color": "#f59e0b" } as React.CSSProperties}>
            <div className={styles.statIconGlow} />
            <DollarSign size={22} className={styles.statIcon} />
          </div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{formatCurrency(totalRevenue)}</div>
            <div className={styles.statLabel}>{labels.revenue} {filterLabel}</div>
            <div className={styles.statTrend} style={{ color: "#f59e0b" }}>
              <TrendingUp size={14} />
              <span>{labels.revenueTrend}</span>
            </div>
          </div>
        </Card>

        <Card className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ "--icon-color": "#3b82f6" } as React.CSSProperties}>
            <div className={styles.statIconGlow} />
            <Activity size={22} className={styles.statIcon} />
          </div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{formatCurrency(averageTicket)}</div>
            <div className={styles.statLabel}>Ticket Promedio</div>
            <div className={styles.statTrend} style={{ color: "#3b82f6" }}>
              <ArrowUpRight size={14} />
              <span>S/ por venta</span>
            </div>
          </div>
        </Card>

        <Card className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ "--icon-color": "#8b5cf6" } as React.CSSProperties}>
            <div className={styles.statIconGlow} />
            <Package size={22} className={styles.statIcon} />
          </div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{itemsSold}</div>
            <div className={styles.statLabel}>Items vendidos</div>
            <div className={styles.statTrend} style={{ color: "#8b5cf6" }}>
              <Award size={14} />
              <span>Unidades</span>
            </div>
          </div>
        </Card>
      </div>

      <div className={styles.chartsGrid}>
        <Card className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>
              Tendencia de ventas {startDate || endDate ? `(${filterLabel})` : "(Últimos 7 días)"}
            </h3>
            <span className={styles.chartBadge}>Soles (S/)</span>
          </div>
          <div className={styles.chartWrapper}>
            <svg viewBox="0 0 500 160" className={styles.lineChartSvg}>
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f97316" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#f97316" stopOpacity="0.0" />
                </linearGradient>
                <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>
              <line x1="40" y1="30" x2="460" y2="30" stroke="rgba(255,255,255,0.03)" strokeDasharray="3" />
              <line x1="40" y1="85" x2="460" y2="85" stroke="rgba(255,255,255,0.03)" strokeDasharray="3" />
              <line x1="40" y1="140" x2="460" y2="140" stroke="rgba(255,255,255,0.08)" />
              {areaPath && <path d={areaPath} fill={`url(#${gradId})`} className={styles.chartAreaPath} />}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#f97316"
                  strokeWidth="3"
                  strokeLinecap="round"
                  filter={`url(#${glowId})`}
                  className={styles.chartLinePath}
                />
              )}
              {points.map((p, idx) => (
                <g key={idx} className={styles.chartPointGroup}>
                  <circle cx={p.x} cy={p.y} r="5" fill="#fff" stroke="#f97316" strokeWidth="2.5" className={styles.chartDot} />
                  <text x={p.x} y="156" textAnchor="middle" className={styles.chartXLabel}>{p.label}</text>
                  <text x={p.x} y={p.y - 12} textAnchor="middle" className={styles.chartValueLabel}>
                    {p.total > 0 ? `S/${p.total.toFixed(0)}` : ""}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </Card>

        <Card className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Métodos de pago {filterLabel}</h3>
          </div>
          {donutSlices.totalPaymentRevenue === 0 ? (
            <div className={styles.emptyDonut}>
              <Activity size={28} className={styles.emptyIcon} />
              <p>Sin transacciones {filterLabel}</p>
            </div>
          ) : (
            <div className={styles.donutContainer}>
              <div className={styles.donutWrapper}>
                <svg viewBox="0 0 100 100" className={styles.donutSvg}>
                  {donutSlices.slices.map((slice, idx) => (
                    <circle
                      key={idx}
                      cx="50" cy="50" r="35"
                      fill="transparent"
                      stroke={slice.color}
                      strokeWidth="8"
                      strokeDasharray={slice.dashArray}
                      strokeDashoffset={slice.dashOffset}
                      strokeLinecap="round"
                      className={styles.donutSlice}
                    />
                  ))}
                  <circle cx="50" cy="50" r="28" fill="#161922" />
                  <g transform="translate(50, 50)">
                    <text textAnchor="middle" dy="-3" className={styles.donutCenterLabel}>TOTAL</text>
                    <text textAnchor="middle" dy="11" className={styles.donutCenterValue}>
                      {formatCurrency(donutSlices.totalPaymentRevenue)}
                    </text>
                  </g>
                </svg>
              </div>
              <div className={styles.donutLegend}>
                {donutSlices.slices.map((slice) => (
                  <div key={slice.method} className={styles.legendItem}>
                    <span className={styles.legendPill} style={{ background: slice.color }} />
                    <span className={styles.legendMethod}>{slice.label}</span>
                    <span className={styles.legendPct}>{slice.percentage.toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      <div className={styles.bottomRow}>
        <Card className={styles.bottomCard}>
          <h3 className={styles.sectionTitle}>
            <Award size={18} style={{ color: "#f97316" }} />
            <span>Productos más vendidos {filterLabel}</span>
          </h3>
          {topProducts.list.length === 0 ? (
            <div className={styles.emptyContainer}>
              <p className={styles.noData}>No hay ventas de productos registradas para {filterLabel}.</p>
            </div>
          ) : (
            <div className={styles.productsList}>
              {topProducts.list.map((p, index) => (
                <div key={p.id} className={styles.productItem}>
                  <div className={styles.productMainInfo}>
                    <div className={styles.productBadge}>#{index + 1}</div>
                    <div className={styles.productText}>
                      <span className={styles.productName}>{p.name}</span>
                      <span className={styles.productPrice}>{formatCurrency(p.price)}</span>
                    </div>
                    <span className={styles.productQty}>{p.qty} u.</span>
                  </div>
                  <div className={styles.progressBarBg}>
                    <div className={styles.progressBarFill} style={{ width: `${(p.qty / topProducts.maxQty) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className={styles.bottomCard}>
          <h3 className={styles.sectionTitle}>
            <AlertTriangle size={18} style={{ color: "#ef4444" }} />
            <span>Alertas de stock bajo</span>
          </h3>
          {lowStock.length === 0 ? (
            <div className={styles.emptyContainer}>
              <p className={styles.noData}>Todo el inventario se encuentra en niveles óptimos.</p>
            </div>
          ) : (
            <div className={styles.alertList}>
              {lowStock.slice(0, 4).map((p) => (
                <div key={p.id} className={styles.alertItem}>
                  <div className={styles.alertBadgeLeft} />
                  <div className={styles.alertMeta}>
                    <span className={styles.alertProdName}>{p.name}</span>
                    <span className={styles.alertStockNum}>Solo quedan {p.stock} unidades</span>
                  </div>
                  <span className={styles.stockWarningBadge}>Mín: {p.minimum_stock}</span>
                </div>
              ))}
              {lowStock.length > 4 && (
                <div className={styles.alertMoreContainer}>
                  <span className={styles.alertMore}>
                    + {lowStock.length - 4} productos adicionales con bajo stock
                  </span>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
