import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { usePageTitle } from "@shared/hooks/usePageTitle";
import { Button } from "@shared/components/Button/Button";
import { StatusBadge } from "@shared/components/Badge/StatusBadge";
import { ConfirmModal } from "@shared/components/ConfirmModal/ConfirmModal";
import { useConfirm } from "@shared/hooks/useConfirm";
import { useUsers, useUserMutations } from "../hooks/useUsers";
import { ROUTES } from "@core/constants/routes";
import { formatDateTime } from "@shared/utils/date.utils";
import styles from "./UserDetailPage.module.scss";

export function UserDetailPage() {
  usePageTitle("Detalle de Usuario");
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: users = [] } = useUsers();
  const { remove } = useUserMutations();
  const { confirm, confirmModalProps } = useConfirm();

  const user = users.find((u) => u.id === id);

  const handleDelete = async () => {
    if (!user) return;
    const ok = await confirm({
      title: "¿Eliminar usuario?",
      message: `"${user.username}" será eliminado permanentemente.`,
      confirmLabel: "Eliminar",
      variant: "danger",
    });
    if (ok) {
      remove.mutate(user.id, { onSuccess: () => navigate(ROUTES.USERS) });
    }
  };

  if (!user) {
    return (
      <div className={styles.page}>
        <div className={styles.notFound}>Usuario no encontrado.</div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Button
          variant="ghost"
          icon={<ArrowLeft size={16} />}
          onClick={() => navigate(ROUTES.USERS)}
          className={styles.back}
        >
          Volver
        </Button>
        <h2 className={styles.title}>Detalle de usuario</h2>
        <div className={styles.actions}>
          <Button
            icon={<Pencil size={15} />}
            onClick={() => navigate(ROUTES.USER_EDIT(id!))}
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
        <p className={styles.sectionTitle}>Información general</p>
        <div className={styles.grid2}>
          <Field label="Usuario" value={user.username} />
          <Field label="Email" value={user.email} />
        </div>
        <div className={styles.grid2}>
          <div className={styles.field}>
            <span className={styles.label}>Rol</span>
            <span
              style={{
                fontWeight: 600,
                color: user.role === "ADMIN" ? "#f97316" : "#64748b",
              }}
            >
              {user.role}
            </span>
          </div>
          <div className={styles.field}>
            <span className={styles.label}>Estado</span>
            <StatusBadge status={user.is_active ? "active" : "inactive"} />
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <p className={styles.sectionTitle}>Actividad</p>
        <div className={styles.grid3}>
          <Field
            label="Último acceso"
            value={user.last_login ? formatDateTime(user.last_login) : "—"}
          />
          <Field label="Creado" value={formatDateTime(user.created_at)} />
          <Field label="Actualizado" value={formatDateTime(user.updated_at)} />
        </div>
        <Field label="ID" value={user.id} mono />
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

