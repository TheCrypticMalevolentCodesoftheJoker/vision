import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { usePageTitle } from "@shared/hooks/usePageTitle";
import { Button } from "@shared/components/Button/Button";
import { StatusBadge } from "@shared/components/Badge/StatusBadge";
import { ConfirmModal } from "@shared/components/ConfirmModal/ConfirmModal";
import { useConfirm } from "@shared/hooks/useConfirm";
import { useCategories, useCategoryMutations } from "../hooks/useCategories";
import { ROUTES } from "@core/constants/routes";
import { formatDateTime } from "@shared/utils/date.utils";
import styles from "./CategoryDetailPage.module.scss";

export function CategoryDetailPage() {
  usePageTitle("Detalle de Categoría");
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: categories = [] } = useCategories();
  const { remove } = useCategoryMutations();
  const { confirm, confirmModalProps } = useConfirm();

  const category = categories.find((c) => c.id === id);

  const handleDelete = async () => {
    if (!category) return;
    const ok = await confirm({
      title: "¿Eliminar categoría?",
      message: `"${category.name}" será eliminada permanentemente.`,
      confirmLabel: "Eliminar",
      variant: "danger",
    });
    if (ok) {
      remove.mutate(category.id, {
        onSuccess: () => navigate(ROUTES.CATEGORIES),
      });
    }
  };

  if (!category) {
    return (
      <div className={styles.page}>
        <div className={styles.notFound}>Categoría no encontrada.</div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Button
          variant="ghost"
          icon={<ArrowLeft size={16} />}
          onClick={() => navigate(ROUTES.CATEGORIES)}
          className={styles.back}
        >
          Volver
        </Button>
        <h2 className={styles.title}>Detalle de categoría</h2>
        <div className={styles.actions}>
          <Button
            icon={<Pencil size={15} />}
            onClick={() => navigate(ROUTES.CATEGORY_EDIT(id!))}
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

      <div className={styles.card}>
        <p className={styles.sectionTitle}>Información</p>
        <div className={styles.grid2}>
          <Field label="Nombre" value={category.name} />
          <div className={styles.field}>
            <span className={styles.label}>Estado</span>
            <StatusBadge status={category.is_active ? "active" : "inactive"} />
          </div>
        </div>
        <Field label="Descripción" value={category.description || "—"} />
      </div>

      <div className={styles.card}>
        <p className={styles.sectionTitle}>Metadatos</p>
        <div className={styles.grid3}>
          <Field label="Creado" value={formatDateTime(category.created_at)} />
          <Field
            label="Actualizado"
            value={formatDateTime(category.updated_at)}
          />
        </div>
        <Field label="ID" value={category.id} mono />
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

