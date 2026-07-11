import { useState, useEffect } from "react";
import { useInventoryMutations } from "../hooks/useInventory";
import type { Product } from "@shared/types/product.types";
import { Button } from "@shared/components/Button/Button";
import styles from "./InventoryAdjustmentModal.module.scss";

interface Props {
  open: boolean;
  products: Product[];
  initialProduct?: Product | null;
  initialType?: "IN" | "OUT";
  onClose: () => void;
}

export function InventoryAdjustmentModal({
  open,
  products,
  initialProduct,
  initialType = "IN",
  onClose,
}: Props) {
  const { adjust } = useInventoryMutations();
  const [productId, setProductId] = useState("");
  const [type, setType] = useState<"IN" | "OUT">("IN");
  const [quantity, setQuantity] = useState<number>(1);
  const [refType, setRefType] = useState<"ADJUSTMENT" | "RETURN" | "INITIAL">("ADJUSTMENT");

  useEffect(() => {
    if (open) {
      setProductId(initialProduct?.id ?? (products[0]?.id || ""));
      setType(initialType);
      setQuantity(1);
      setRefType("ADJUSTMENT");
    }
  }, [open, initialProduct, initialType, products]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || quantity <= 0) return;

    adjust.mutate(
      {
        product_id: productId,
        movement_type: type,
        quantity,
        reference_type: refType,
      },
      {
        onSuccess: () => onClose(),
      }
    );
  };

  const isRowAction = !!initialProduct;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <form
        className={styles.dialog}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h3 className={styles.title}>
          {type === "IN" ? "Registrar Entrada" : "Registrar Salida"}
        </h3>

        {isRowAction ? (
          <div className={styles.lockedInfo}>
            <div className={styles.lockedField}>
              <span className={styles.lockedLabel}>Producto:</span>
              <span className={styles.lockedValue}>
                {initialProduct?.name} (Stock actual: {initialProduct?.stock})
              </span>
            </div>
          </div>
        ) : (
          <div className={styles.field}>
            <label className={styles.label}>Producto</label>
            <select
              className={styles.select}
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              required
            >
              <option value="" disabled>Seleccione un producto</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (Stock: {p.stock})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className={styles.field}>
          <label className={styles.label}>Cantidad</label>
          <input
            type="number"
            className={styles.input}
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            autoFocus
            required
          />
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" type="button" onClick={onClose} disabled={adjust.isPending}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit" loading={adjust.isPending}>
            Registrar
          </Button>
        </div>
      </form>
    </div>
  );
}

