import { usePageTitle } from "@shared/hooks/usePageTitle";
import { useNavigate } from "react-router-dom";
import { Plus, Eye } from "lucide-react";
import { Button } from "@shared/components/Button/Button";
import { DataTable, type Column } from "@shared/components/DataTable/DataTable";
import { StatusBadge } from "@shared/components/Badge/StatusBadge";
import { ConfirmModal } from "@shared/components/ConfirmModal/ConfirmModal";
import { useConfirm } from "@shared/hooks/useConfirm";
import { useCategories, useCategoryMutations } from "../hooks/useCategories";
import type { Category } from "@shared/types/category.types";
import { ROUTES } from "@core/constants/routes";
import { formatDateTime } from "@shared/utils/date.utils";
import styles from "./CategoriesPage.module.scss";

export function CategoriesPage() {
  usePageTitle("Gestión de Categorías");
  const navigate = useNavigate();
  const { data = [], isLoading } = useCategories();
  const { remove } = useCategoryMutations();
  const { confirm, confirmModalProps } = useConfirm();

  const columns: Column<Category>[] = [
    { key: "name", header: "Nombre", render: (r) => r.name },
    { key: "desc", header: "Descripción", render: (r) => r.description || "—" },
    {
      key: "status",
      header: "Estado",
      render: (r) => (
        <StatusBadge status={r.is_active ? "active" : "inactive"} />
      ),
    },
    {
      key: "created",
      header: "Creado",
      render: (r) => formatDateTime(r.created_at),
    },
    {
      key: "actions",
      header: "Acciones",
      width: "100px",
      render: (r) => (
        <div className={styles.actions}>
          <Button
            variant="glass"
            size="sm"
            icon={<Eye size={14} />}
            onClick={() => navigate(ROUTES.CATEGORY(r.id))}
          >
            Detalle
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <h2>Categorías</h2>
        <Button
          icon={<Plus size={16} />}
          onClick={() => navigate(ROUTES.CATEGORY_NEW)}
        >
          Nueva categoría
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={data}
        loading={isLoading}
        keyExtractor={(r) => r.id}
        emptyTitle="Sin categorías"
        emptyDescription="Crea la primera categoría para organizar tus productos."
      />
      <ConfirmModal {...confirmModalProps} loading={remove.isPending} />
    </div>
  );
}

