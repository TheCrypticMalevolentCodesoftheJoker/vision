import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { usePageTitle } from "@shared/hooks/usePageTitle";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@shared/components/Button/Button";
import { StatusBadge } from "@shared/components/Badge/StatusBadge";
import { useUsers } from "@features/users/presentation/hooks/useUsers";
import { useProducts } from "@features/products/presentation/hooks/useProducts";
import { detectionsService } from "../../services/detections.service";
import { formatDateTime } from "@shared/utils/date.utils";
import { ROUTES } from "@core/constants/routes";
import { QUERY_KEYS } from "@shared/api";
import styles from "./DetectionDetailPage.module.scss";

export function DetectionDetailPage() {
  usePageTitle("Detalle de Detección");
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: users = [] } = useUsers();
  const { data: products = [] } = useProducts();

  const { data: detection, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.DETECTIONS, id],
    queryFn: () => detectionsService.getById(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.notFound}>Cargando detalle de detección…</div>
      </div>
    );
  }

  if (!detection) {
    return (
      <div className={styles.page}>
        <div className={styles.header}>
          <Button variant="ghost" icon={<ArrowLeft size={16} />} onClick={() => navigate(ROUTES.DETECTIONS)}>
            Volver
          </Button>
          <h2>Detalle de detección</h2>
        </div>
        <div className={styles.notFound}>Detección no encontrada.</div>
      </div>
    );
  }

  const details = detection.details ?? [];
  const operator = users.find((u) => u.id === detection.operator_id);
  const operatorName = operator ? operator.username : detection.operator_id;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Button variant="ghost" icon={<ArrowLeft size={16} />} onClick={() => navigate(ROUTES.DETECTIONS)}>
          Volver
        </Button>
        <h2 className={styles.title}>Detalle de detección</h2>
      </div>

      <div className={styles.card}>
        <p className={styles.sectionTitle}>Resumen de sesión</p>
        <div className={styles.grid3}>
          <Field label="Cámara" value={detection.camera_name} />
          <Field label="Operador" value={operatorName} />
          <div className={styles.field}>
            <span className={styles.label}>Estado</span>
            <div style={{ marginTop: 2 }}>
              <StatusBadge status={detection.status as any} />
            </div>
          </div>
        </div>
        <div className={styles.grid3}>
          <Field label="Inicio" value={formatDateTime(detection.started_at)} />
          <Field
            label="Fin"
            value={detection.ended_at ? formatDateTime(detection.ended_at) : "—"}
          />
          <Field
            label="Duración"
            value={
              detection.duration_seconds
                ? `${detection.duration_seconds} seg.`
                : "—"
            }
          />
        </div>
        <Field label="ID" value={detection.id} mono />
      </div>

      <div className={styles.card}>
        <p className={styles.sectionTitle}>Productos detectados ({details.length})</p>
        {details.length === 0 ? (
          <p className={styles.notFound}>No se registraron productos en esta sesión.</p>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Producto</th>
                  <th className={styles.th} style={{ textAlign: "right" }}>
                    Confianza
                  </th>
                  <th className={styles.th} style={{ textAlign: "right" }}>
                    Tiempo detección
                  </th>
                  <th className={styles.th}>Tracking ID</th>
                  <th className={styles.th} style={{ textAlign: "right" }}>
                    Hora
                  </th>
                </tr>
              </thead>
              <tbody>
                {details.map((d, i) => {
                  const product = products.find((p) => p.id === d.product_id);
                  const productName = product ? product.name : d.product_id;
                  const confidenceText = d.confidence
                    ? `${(d.confidence * 100).toFixed(0)}%`
                    : "—";
                  const latencyText = d.detection_latency_ms != null
                    ? d.detection_latency_ms < 1000
                      ? `${d.detection_latency_ms} ms`
                      : `${(d.detection_latency_ms / 1000).toFixed(1)} s`
                    : "—";

                  return (
                    <tr key={i} className={styles.tr}>
                      <td className={styles.td}>{productName}</td>
                      <td className={styles.td} style={{ textAlign: "right" }}>
                        {confidenceText}
                      </td>
                      <td className={styles.td} style={{ textAlign: "right" }}>
                        {latencyText}
                      </td>
                      <td className={styles.td}>{d.tracking_id || "—"}</td>
                      <td className={styles.td} style={{ textAlign: "right" }}>
                        {formatDateTime(d.detected_at)}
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

