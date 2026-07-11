import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { usePageTitle } from "@shared/hooks/usePageTitle";
import { Button } from "@shared/components/Button/Button";
import { StatusBadge } from "@shared/components/Badge/StatusBadge";
import { ConfirmModal } from "@shared/components/ConfirmModal/ConfirmModal";
import { useConfirm } from "@shared/hooks/useConfirm";
import { useProducts, useProductMutations } from "../hooks/useProducts";
import { useCategories } from "@features/categories/presentation/hooks/useCategories";
import { getStockStatus } from "@shared/types/product.types";
import { ROUTES } from "@core/constants/routes";
import { formatCurrency } from "@shared/utils/currency.utils";
import { formatDateTime } from "@shared/utils/date.utils";
import styles from "./ProductDetailPage.module.scss";

export function ProductDetailPage() {
  usePageTitle("Detalle de Producto");
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: products = [] } = useProducts();
  const { data: categories = [] } = useCategories();
  const { remove } = useProductMutations();
  const { confirm, confirmModalProps } = useConfirm();

  const product = products.find((p) => p.id === id);
  const categoryName = product
    ? (categories.find((c) => c.id === product.category_id)?.name ?? "—")
    : "—";

  const handleDelete = async () => {
    if (!product) return;
    const ok = await confirm({
      title: "¿Eliminar producto?",
      message: `"${product.name}" (${product.sku}) será eliminado permanentemente.`,
      confirmLabel: "Eliminar",
      variant: "danger",
    });
    if (ok) {
      remove.mutate(product.id, {
        onSuccess: () => navigate(ROUTES.PRODUCTS),
      });
    }
  };

  if (!product) {
    return (
      <div className={styles.page}>
        <div className={styles.notFound}>Producto no encontrado.</div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Button
          variant="ghost"
          icon={<ArrowLeft size={16} />}
          onClick={() => navigate(ROUTES.PRODUCTS)}
          className={styles.back}
        >
          Volver
        </Button>
        <h2 className={styles.title}>Detalle de producto</h2>
        <div className={styles.actions}>
          <Button
            icon={<Pencil size={15} />}
            onClick={() => navigate(ROUTES.PRODUCT_EDIT(id!))}
          >
            Editar
          </Button>
          <Button
            icon={<Trash2 size={15} />}
            loading={remove.isPending}
            onClick={handleDelete}
          >
            Eliminar
          </Button>
        </div>
      </div>

      {product.image_url && (
        <div className={styles.card}>
          <img
            src={product.image_url}
            alt={product.name}
            className={styles.productImage}
          />
        </div>
      )}

      <div className={styles.card}>
        <p className={styles.sectionTitle}>Identificación</p>
        <div className={styles.grid3}>
          <Field label="SKU" value={product.sku} mono />
          <Field label="Clase YOLO" value={product.yolo_class || "—"} mono />
          <Field label="Categoría" value={categoryName} />
        </div>
        <Field label="Descripción" value={product.description || "—"} />
      </div>

      <div className={styles.card}>
        <p className={styles.sectionTitle}>Precio y stock</p>
        <div className={styles.grid3}>
          <Field label="Precio" value={formatCurrency(product.price)} />
          <Field label="Stock actual" value={String(product.stock)} />
          <Field label="Stock mínimo" value={String(product.minimum_stock)} />
        </div>
        <div className={styles.grid2}>
          <div className={styles.field}>
            <span className={styles.label}>Estado stock</span>
            <StatusBadge status={getStockStatus(product)} />
          </div>
          <div className={styles.field}>
            <span className={styles.label}>Activo</span>
            <StatusBadge status={product.is_active ? "active" : "inactive"} />
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <p className={styles.sectionTitle}>Metadatos</p>
        <div className={styles.grid2}>
          <Field label="Creado" value={formatDateTime(product.created_at)} />
          <Field
            label="Actualizado"
            value={formatDateTime(product.updated_at)}
          />
        </div>
        <Field label="ID" value={product.id} mono />
      </div>

      <ConfirmModal {...confirmModalProps} loading={remove.isPending} />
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

