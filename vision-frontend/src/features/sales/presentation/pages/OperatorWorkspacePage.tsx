import { usePageTitle } from "@shared/hooks/usePageTitle";
import { useState, useEffect, useRef } from "react";
import { useDetectionLoop } from "../hooks/useDetectionLoop";
import { Trash2, ShoppingCart, ArrowLeft, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@shared/components/Button/Button";
import { Spinner } from "@shared/components/Spinner/Spinner";
import { CameraView } from "../components/CameraView";
import { CameraSelector } from "../components/CameraSelector";
import { NoCameraMessage } from "../components/NoCameraMessage";
import { useCamera } from "../hooks/useCamera";
import { useProducts } from "@features/products/presentation/hooks/useProducts";
import { useConfirmSale } from "../hooks/useConfirmSale";
import type { LocalDetection } from "../hooks/useConfirmSale";
import { useSaleCart } from "../hooks/useSaleCart";
import { useAuthStore } from "@app/store/auth.store";
import { ROUTES } from "@core/constants/routes";
import { formatCurrency } from "@shared/utils/currency.utils";
import type { PaymentMethod } from "@shared/types/sale.types";
import styles from "./OperatorWorkspacePage.module.scss";

const PAYMENT_METHODS: PaymentMethod[] = ["CASH", "CARD", "YAPE", "PLIN"];
const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  CASH: "Efectivo",
  CARD: "Tarjeta",
  YAPE: "Yape",
  PLIN: "Plin",
};

export function OperatorWorkspacePage() {
  usePageTitle("Nueva Venta");
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const {
    cameras,
    selected,
    selectCamera,
    loading,
    hasCamera,
    permissionDenied,
  } = useCamera();
  const { data: products = [] } = useProducts();
  const { items, addItem, removeItem, updateQty, clear, subtotal, tax, total } =
    useSaleCart();
  const { confirm, isPending } = useConfirmSale();
  const [payment, setPayment] = useState<PaymentMethod>("CASH");
  const [scanning, setScanning] = useState(false);
  const [detectionRunning, setDetectionRunning] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [device, setDevice] = useState<string | null>(null);

  const startedRef = useRef(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const detectedKeys = useRef(new Set<string>());
  const localDetections = useRef<LocalDetection[]>([]);
  const cameraNameRef = useRef("default");
  const sessionStartedAt = useRef(new Date().toISOString());

  // Detectar GPU/CPU al montar
  useEffect(() => {
    async function checkDevice() {
      if (window.electronAPI?.ai?.health) {
        try {
          const res = await window.electronAPI.ai.health();
          if (res.ok && res.device) {
            setDevice(res.device);
          }
        } catch (e) {
          console.error("Error checking AI device:", e);
        }
      }
    }
    checkDevice();
  }, []);

  // Reset cameraReady cuando cambia la cámara
  useEffect(() => {
    setCameraReady(false);
  }, [selected]);

  // Arrancar detección al entrar (no API, solo local)
  useEffect(() => {
    if (!loading && selected && !startedRef.current) {
      startedRef.current = true;
      cameraNameRef.current =
        cameras.find((c) => c.id === selected)?.label ?? "default";
      sessionStartedAt.current = new Date().toISOString();
      setDetectionRunning(true);
    }
  }, [loading, selected, cameras]);

  const handleRefresh = () => {
    clear();
    detectedKeys.current.clear();
    localDetections.current = [];
    sessionStartedAt.current = new Date().toISOString();
    setScanning(true);
    setTimeout(() => setScanning(false), 1500);
  };

  useDetectionLoop({
    running: detectionRunning,
    videoRef,
    products,
    sessionStartedAt,
    detectedKeys,
    localDetections,
    onProductDetected: addItem,
  });

  const handleConfirm = async () => {
    if (!user) return;
    const ok = await confirm({
      cameraName: cameraNameRef.current,
      operatorId: user.id,
      sessionStartedAt: sessionStartedAt.current,
      detections: localDetections.current,
      items,
      paymentMethod: payment,
    });
    if (ok) {
      clear();
      navigate(ROUTES.SALES);
    }
  };

  if (loading) return <Spinner label="Detectando cámaras..." />;

  return (
    <div className={styles.workspace}>
      {/* ── PANEL IZQUIERDO: Cámara ── */}
      <div className={styles.cameraPanel}>
        <div className={styles.cameraHeader}>
          <Button
            variant="ghost"
            size="sm"
            icon={<ArrowLeft size={15} />}
            onClick={() => navigate(ROUTES.SALES)}
          >
            Volver
          </Button>
          <div className={styles.cameraControls}>
            {hasCamera && selected && (
              <CameraSelector
                cameras={cameras}
                selected={selected}
                onSelect={selectCamera}
                permissionDenied={permissionDenied}
              />
            )}
            {device && (
              <span
                className={`${styles.deviceBadge} ${device === "GPU" ? styles.gpu : styles.cpu}`}
              >
                {device}
              </span>
            )}
            <Button
              variant="primary"
              className={styles.reloadBtn}
              icon={<RotateCcw size={15} />}
              onClick={handleRefresh}
            />
          </div>
        </div>

        <div
          className={`${styles.cameraBox} ${!hasCamera || !selected || !cameraReady ? styles.noCameraBox : ""}`}
        >
          {hasCamera && selected ? (
            <>
              <CameraView
                cameraId={selected}
                videoRef={videoRef}
                onPlaying={() => setCameraReady(true)}
                onWaiting={() => setCameraReady(false)}
                className={
                  cameraReady ? styles.videoReady : styles.videoLoading
                }
              />
              {!cameraReady && (
                <div className={styles.cameraWaiting}>
                  <NoCameraMessage />
                </div>
              )}
            </>
          ) : (
            <NoCameraMessage />
          )}
          {detectionRunning && <span className={styles.liveDot} />}
          {scanning && (
            <div className={styles.scanOverlay}>
              <div className={styles.scanLine} />
              <span className={styles.scanLabel}>Escaneando...</span>
            </div>
          )}
        </div>
      </div>

      {/* ── PANEL DERECHO: Carrito ── */}
      <div className={styles.salePanel}>
        <div className={styles.saleHeader}>
          <ShoppingCart size={18} />
          <h2 className={styles.panelTitle}>Venta</h2>
          {items.length > 0 && (
            <span className={styles.itemCount}>{items.length}</span>
          )}
        </div>

        <div className={styles.cartItems}>
          {items.length === 0 ? (
            <div className={styles.emptyCart}>
              <ShoppingCart size={36} strokeWidth={1} />
              <p>Agrega productos desde el panel izquierdo</p>
            </div>
          ) : (
            items.map((item) => {
              const product = products.find((p) => p.id === item.product_id);
              return (
                <div key={item.product_id} className={styles.cartItem}>
                  <span className={styles.cartName}>
                    {product?.name ?? "—"}
                  </span>
                  <div className={styles.cartControls}>
                    <button
                      className={styles.qtyBtn}
                      onClick={() =>
                        updateQty(
                          item.product_id,
                          Math.max(1, item.quantity - 1),
                        )
                      }
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={product?.stock}
                      value={item.quantity}
                      className={styles.qtyInput}
                      onChange={(e) =>
                        updateQty(item.product_id, Number(e.target.value))
                      }
                    />
                    <button
                      className={styles.qtyBtn}
                      onClick={() =>
                        updateQty(item.product_id, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>
                  <span className={styles.cartPrice}>
                    {formatCurrency(item.quantity * item.unit_price)}
                  </span>
                  <button
                    className={styles.removeBtn}
                    onClick={() => removeItem(item.product_id)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className={styles.totals}>
          <div className={styles.totalRow}>
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className={styles.totalRow}>
            <span>IGV (18%)</span>
            <span>{formatCurrency(tax)}</span>
          </div>
          <div className={`${styles.totalRow} ${styles.grand}`}>
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>

        <div className={styles.paymentSection}>
          <p className={styles.payLabel}>Método de pago</p>
          <div className={styles.payBtns}>
            {PAYMENT_METHODS.map((m) => (
              <button
                key={m}
                className={`${styles.payBtn} ${payment === m ? styles.payActive : ""}`}
                onClick={() => setPayment(m)}
              >
                {PAYMENT_LABELS[m]}
              </button>
            ))}
          </div>
        </div>

        <Button
          size="lg"
          style={{ width: "100%" }}
          disabled={!items.length}
          loading={isPending}
          onClick={handleConfirm}
        >
          Confirmar venta
        </Button>
      </div>
    </div>
  );
}

