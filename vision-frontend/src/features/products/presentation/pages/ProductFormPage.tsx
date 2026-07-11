import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { usePageTitle } from "@shared/hooks/usePageTitle";
import { Button } from "@shared/components/Button/Button";
import { Input } from "@shared/components/Input/Input";
import { ProductImageUpload } from "../components/ProductImageUpload";
import { useProducts, useProductMutations } from "../hooks/useProducts";
import { useCategories } from "@features/categories/presentation/hooks/useCategories";
import { yoloClasses } from "../hooks/useYoloClasses";
import { ROUTES } from "@core/constants/routes";
import styles from "./ProductFormPage.module.scss";

const schema = z.object({
  sku: z.string().min(1, "SKU requerido"),
  name: z.string().min(1, "Nombre requerido"),
  description: z.string().optional(),
  category_id: z.string().optional(),
  yolo_class: z.string().optional(),
  price: z.coerce.number().min(0),
  stock: z.coerce.number().min(0),
  minimum_stock: z.coerce.number().min(0),
});
type FormData = z.infer<typeof schema>;

export function ProductFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  usePageTitle(isEdit ? "Editar Producto" : "Nuevo Producto");

  const navigate = useNavigate();
  const { data: products = [] } = useProducts();
  const { data: categories = [] } = useCategories();
  const { create, update } = useProductMutations();
  const isLoading = create.isPending || update.isPending;

  const product = isEdit ? products.find((p) => p.id === id) : null;
  const [imageUrl, setImageUrl] = useState(product?.image_url ?? "");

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
      product
        ? {
            sku: product.sku,
            name: product.name,
            description: product.description ?? "",
            category_id: product.category_id ?? "",
            yolo_class: product.yolo_class ?? "",
            price: product.price,
            stock: product.stock,
            minimum_stock: product.minimum_stock,
          }
        : {
            sku: "",
            name: "",
            description: "",
            category_id: "",
            yolo_class: "",
            price: 0,
            stock: 0,
            minimum_stock: 0,
          },
    );
    setImageUrl(product?.image_url ?? "");
  }, [product, reset]);

  const back = () =>
    navigate(isEdit ? ROUTES.PRODUCT(id!) : ROUTES.PRODUCTS);

  const onSubmit = (data: FormData) => {
    const payload = { ...data, image_url: imageUrl };
    const action = isEdit
      ? update.mutateAsync({ id: id!, dto: payload })
      : create.mutateAsync(payload);
    action
      .then(() =>
        navigate(isEdit ? ROUTES.PRODUCT(id!) : ROUTES.PRODUCTS),
      )
      .catch(() => {});
  };

  if (isEdit && products.length > 0 && !product) {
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
          onClick={back}
          className={styles.back}
        >
          Volver
        </Button>
        <h2 className={styles.title}>
          {isEdit ? `Actualizar producto` : "Nuevo Producto"}
        </h2>
        <div className={styles.actions}>
          <Button variant="ghost" onClick={back}>
            Cancelar
          </Button>
          <Button type="submit" form="product-form" loading={isLoading}>
            {isEdit ? "Actualizar producto" : "Crear producto"}
          </Button>
        </div>
      </div>

      <form
        id="product-form"
        className={styles.form}
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className={styles.layout}>
          <div className={styles.sidebar}>
            <div className={styles.card}>
              <p className={styles.sectionTitle}>Imagen</p>
              <ProductImageUpload
                currentUrl={imageUrl}
                onUploaded={setImageUrl}
              />
            </div>
          </div>

          <div className={styles.main}>
            <div className={styles.card}>
              <p className={styles.sectionTitle}>Identificación</p>
              <div className={styles.grid2}>
                <Input
                  label="SKU"
                  error={errors.sku?.message}
                  {...register("sku")}
                />
                <div className={styles.field}>
                  <label className={styles.label}>Categoría</label>
                  <select
                    className={styles.select}
                    {...register("category_id")}
                  >
                    <option value="">Sin categoría</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className={styles.grid2}>
                <Input
                  label="Nombre"
                  error={errors.name?.message}
                  {...register("name")}
                />
                <div className={styles.field}>
                  <label className={styles.label}>Clase YOLO</label>
                  {yoloClasses.length > 0 ? (
                    <select
                      className={styles.select}
                      {...register("yolo_class")}
                    >
                      <option value="">Sin clase</option>
                      {yoloClasses.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      className={styles.select}
                      placeholder="ej: gaseosa_inca"
                      {...register("yolo_class")}
                    />
                  )}
                </div>
              </div>
              <Input label="Descripción" {...register("description")} />
            </div>
          </div>
        </div>

        <div className={styles.card}>
          <p className={styles.sectionTitle}>Precio y stock</p>
          <div className={styles.grid3}>
            <Input
              label="Precio (S/.)"
              type="number"
              step="0.01"
              error={errors.price?.message}
              {...register("price")}
            />
            <Input
              label="Stock"
              type="number"
              error={errors.stock?.message}
              {...register("stock")}
            />
            <Input
              label="Stock mínimo"
              type="number"
              error={errors.minimum_stock?.message}
              {...register("minimum_stock")}
            />
          </div>
        </div>
      </form>
    </div>
  );
}

