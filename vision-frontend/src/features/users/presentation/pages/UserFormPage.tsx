import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { usePageTitle } from "@shared/hooks/usePageTitle";
import { Button } from "@shared/components/Button/Button";
import { Input } from "@shared/components/Input/Input";
import { useUsers, useUserMutations } from "../hooks/useUsers";
import { ROUTES } from "@core/constants/routes";
import styles from "./UserFormPage.module.scss";

const createSchema = z.object({
  username: z.string().min(1, "Nombre de usuario requerido"),
  email: z.string().email("Email inválido"),
  password_hash: z.string().min(8, "Mínimo 8 caracteres"),
  role: z.enum(["ADMIN", "OPERADOR"]),
});

const editSchema = z.object({
  username: z.string().min(1, "Nombre de usuario requerido"),
  email: z.string().email("Email inválido"),
  password_hash: z.string().optional(),
  role: z.enum(["ADMIN", "OPERADOR"]),
});

type FormData = z.infer<typeof createSchema>;

export function UserFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  usePageTitle(isEdit ? "Editar Usuario" : "Nuevo Usuario");

  const navigate = useNavigate();
  const { data: users = [] } = useUsers();
  const { create, update } = useUserMutations();
  const isLoading = create.isPending || update.isPending;

  const user = isEdit ? users.find((u) => u.id === id) : null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(isEdit ? editSchema : createSchema),
  });

  useEffect(() => {
    reset(
      user
        ? {
            username: user.username,
            email: user.email,
            role: user.role,
            password_hash: "",
          }
        : { username: "", email: "", password_hash: "", role: "OPERADOR" },
    );
  }, [user, reset]);

  const back = () =>
    navigate(isEdit ? ROUTES.USER(id!) : ROUTES.USERS);

  const onSubmit = (data: FormData) => {
    const action = isEdit
      ? update.mutateAsync({ id: id!, dto: data })
      : create.mutateAsync(data);
    action
      .then(() =>
        navigate(isEdit ? ROUTES.USER(id!) : ROUTES.USERS),
      )
      .catch(() => {});
  };

  if (isEdit && users.length > 0 && !user) {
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
          onClick={back}
          className={styles.back}
        >
          Volver
        </Button>
        <h2 className={styles.title}>
          {isEdit ? `Actualizar usuario` : "Nuevo usuario"}
        </h2>
        <div className={styles.actions}>
          <Button variant="ghost" onClick={back}>
            Cancelar
          </Button>
          <Button type="submit" form="user-form" loading={isLoading}>
            {isEdit ? "Guardar cambios" : "Crear usuario"}
          </Button>
        </div>
      </div>

      <form
        id="user-form"
        className={styles.form}
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className={styles.card}>
          <p className={styles.sectionTitle}>Información de acceso</p>
          <div className={styles.grid2}>
            <Input
              label="Nombre de usuario"
              error={errors.username?.message}
              {...register("username")}
            />
            <Input
              label="Email"
              type="email"
              error={errors.email?.message}
              {...register("email")}
            />
          </div>
          <div className={styles.grid2}>
            <Input
              label={
                isEdit
                  ? "Nueva contraseña (dejar vacío para no cambiar)"
                  : "Contraseña"
              }
              type="password"
              error={errors.password_hash?.message}
              {...register("password_hash")}
            />
            <div className={styles.field}>
              <label className={styles.label}>Rol</label>
              <select className={styles.select} {...register("role")}>
                <option value="OPERADOR">Operador</option>
                <option value="ADMIN">Administrador</option>
              </select>
              {errors.role && (
                <span className={styles.error}>{errors.role.message}</span>
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

