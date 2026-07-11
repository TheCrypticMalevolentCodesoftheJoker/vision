import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { usePageTitle } from "@shared/hooks/usePageTitle";
import { Button } from "@shared/components/Button/Button";
import { Input } from "@shared/components/Input/Input";
import { useCategories, useCategoryMutations } from "../hooks/useCategories";
import { ROUTES } from "@core/constants/routes";
import styles from "./CategoryFormPage.module.scss";

const schema = z.object({
  name: z.string().min(1, "Nombre requerido"),
  description: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export function CategoryFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  usePageTitle(isEdit ? "Editar Categoría" : "Nueva Categoría");

  const navigate = useNavigate();
  const { data: categories = [] } = useCategories();
  const { create, update } = useCategoryMutations();
  const isLoading = create.isPending || update.isPending;

  const category = isEdit ? categories.find((c) => c.id === id) : null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    reset(
      category
        ? { name: category.name, description: category.description ?? "" }
        : { name: "", description: "" },
    );
  }, [category, reset]);

  const back = () =>
    navigate(isEdit ? ROUTES.CATEGORY(id!) : ROUTES.CATEGORIES);

  const onSubmit = (data: FormData) => {
    const action = isEdit
      ? update.mutateAsync({ id: id!, dto: data })
      : create.mutateAsync(data);
    action
      .then(() =>
        navigate(isEdit ? ROUTES.CATEGORY(id!) : ROUTES.CATEGORIES),
      )
      .catch(() => {});
  };

  if (isEdit && categories.length > 0 && !category) {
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
          onClick={back}
          className={styles.back}
        >
          Volver
        </Button>
        <h2 className={styles.title}>
          {isEdit ? `Actualizar categoría` : "Nueva categoría"}
        </h2>
        <div className={styles.actions}>
          <Button variant="ghost" onClick={back}>
            Cancelar
          </Button>
          <Button type="submit" form="category-form" loading={isLoading}>
            {isEdit ? "Guardar cambios" : "Crear categoría"}
          </Button>
        </div>
      </div>

      <form
        id="category-form"
        className={styles.form}
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className={styles.card}>
          <p className={styles.sectionTitle}>Información</p>
          <Input
            label="Nombre"
            error={errors.name?.message}
            {...register("name")}
          />
          <Input label="Descripción" {...register("description")} />
        </div>
      </form>
    </div>
  );
}

