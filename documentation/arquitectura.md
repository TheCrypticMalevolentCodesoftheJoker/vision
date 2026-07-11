# Arquitectura del Sistema — Vision Minimarket

El sistema está compuesto por tres proyectos que trabajan juntos en la misma máquina del operador (Windows) y en AWS.

---

## Diagrama completo

```
══════════════════════════════════════════════════════════════════════════════════
  MÁQUINA DEL OPERADOR  (Windows)
══════════════════════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────────────────────┐
│                        vision-frontend  (Electron App)                      │
│                                                                             │
│  ┌──────────────────────────────┐   ┌─────────────────────────────────────┐ │
│  │  features/admin/             │   │  features/operator/                 │ │
│  │  Dashboard · Users           │   │  Dashboard                          │ │
│  │  Products · Categories       │   │  Sales Workspace                    │ │
│  │  Sales · Detections          │   │  ┌─────────────────────────────┐    │ │
│  │  Inventory · Movements       │   │  │  useCamera()                │    │ │
│  │  Settings                    │   │  │  useDetectionLoop() 500ms   │    │ │
│  └──────────────────────────────┘   │  │  useSaleCart()              │    │ │
│                                     │  │  useConfirmSale()           │    │ │
│                                     │  └─────────────────────────────┘    │ │
│                                     └─────────────────────────────────────┘ │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  Electron Main Process  (Node.js)                                    │  │
│  │                                                                      │  │
│  │  app.js        →  spawn/kill vision-ai-server.exe                   │  │
│  │  camera.ipc.js →  IPC handler para GET /cameras                     │  │
│  │  ai.ipc.js     →  IPC handler para POST /detect                     │  │
│  │  preload/      →  contextBridge → window.electronAPI                │  │
│  └──────────┬─────────────────────────────────────────────────────────┘  │
└─────────────┼───────────────────────────────────────────────────────────────┘
              │  spawn subprocess
              ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                  vision-ai-server.exe  (FastAPI · localhost:8765)            │
│                                                                             │
│  GET /cameras                                                               │
│    cv2.VideoCapture(0,1,2,3) → lista cámaras conectadas                    │
│                                                                             │
│  POST /detect  { frame: base64, confidence, use_tracking }                 │
│    decode_frame()  →  numpy ndarray                                         │
│    use_tracking: false  →  model.predict()   → { class_name, bbox }        │
│    use_tracking: true   →  model.track()     → { class_name, bbox,         │
│                                                   tracking_id }            │
└─────────────────────────────────────────────────────────────────────────────┘

══════════════════════════════════════════════════════════════════════════════════
  AWS CLOUD
══════════════════════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────────────────────┐
│                          Amazon Cognito                                     │
│  User Pool · grupos ADMIN / OPERADOR                                        │
│  Emite idToken (JWT, 1h) + refreshToken (30d)                               │
│  El frontend lee cognito:groups del JWT para saber el rol                   │
└──────────────────────────────┬──────────────────────────────────────────────┘
                               │  valida JWT en cada request
                               ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│              Amazon API Gateway  —  vision-dev-api                          │
│              Cognito Authorizer → rechaza requests sin token válido         │
├──────────────────────┬──────────────────────────────────────────────────────┤
│  /users              │  /products          /categories                      │
│  /sales              │  /detections        /inventory-movements              │
└──────────────────────┴──────────┬───────────────────────────────────────────┘
                                  │  Invoke
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│              AWS Lambda  (Python 3.12)                                      │
│                                                                             │
│  vision-users.py              ←  CRUD + sync Cognito                        │
│  vision-products.py           ←  CRUD + presigned URL S3                   │
│  vision-categories.py         ←  CRUD                                       │
│  vision-sales.py              ←  transact_write (stock atómico)             │
│  vision-detections.py         ←  auditoría IA                               │
│  vision-inventory-movements.py ← ajustes manuales de stock                 │
└────────┬──────────────────────────────────────────────┬─────────────────────┘
         │  DynamoDB                                     │  S3 / Cognito
         ▼                                               ▼
┌──────────────────────────┐             ┌──────────────────────────────────┐
│  Amazon DynamoDB         │             │  Amazon S3                       │
│                          │             │  vision-dev-product-images       │
│  vision-dev-users        │             │  Presigned PUT → frontend sube   │
│  vision-dev-products     │             │  imágenes directo (sin Lambda)   │
│  vision-dev-categories   │             └──────────────────────────────────┘
│  vision-dev-sales        │
│  vision-dev-detections   │
│  vision-dev-inventory-   │
│    movements             │
└──────────────────────────┘
```

---

## Cómo se relacionan los tres proyectos

```
                    vision-frontend
                          │
          ┌───────────────┼───────────────┐
          │               │               │
          ▼               ▼               ▼
    AWS Cognito    vision-backend    vision-ai-server
    (login/auth)   (datos negocio)   (inferencia IA)
          │               │               │
          │   JWT token   │  HTTPS+JWT    │  HTTP local
          └───────────────┘               │
                                          │  IPC (Electron)
                                          └──────────────────┘
```

| Proyecto            | Qué hace                               | Con quién habla                       |
| ------------------- | -------------------------------------- | ------------------------------------- |
| **vision-frontend** | UI de escritorio para Admin y Operador | ← con los tres                        |
| **vision-backend**  | API REST de datos de negocio en AWS    | ← solo con el frontend                |
| **vision-ai**       | Inferencia YOLO en local               | ← solo con el frontend (via IPC/HTTP) |

**vision-backend y vision-ai no se hablan entre sí.** El frontend es el orquestador.

---

## Flujo completo — Operador registra una venta

```
1. LOGIN
   Operador ingresa email + password
   → frontend llama AWS Cognito SDK directamente
   → Cognito devuelve idToken (JWT) + rol (OPERADOR)
   → frontend guarda token en auth.store (Zustand)

2. CARGAR DATOS
   frontend carga catálogo de productos
   → GET /products (API Gateway + Lambda + DynamoDB)
   → React Query cachea la respuesta

3. ABRIR CÁMARA
   useCamera() consulta qué cámaras hay
   → electronAPI.camera.list() → IPC → camera.ipc.js
   → GET /cameras → vision-ai → cv2.VideoCapture(0,1,2,3)
   → retorna lista de cámaras disponibles

   navigator.mediaDevices.getUserMedia()
   → abre el stream de video en el <video> del workspace

4. DETECTAR PRODUCTOS  (loop cada 500ms)
   canvas.toDataURL() → base64 JPEG del frame actual
   → electronAPI.ai.detect(frame) → IPC → ai.ipc.js
   → POST /detect → vision-ai → YOLO.track(persist=True)
   → { class_name: "coca-cola", tracking_id: "1", confidence: 0.87 }

   useDetectionLoop():
   → filtra confidence < 0.5
   → verifica que tracking_id no esté ya en el carrito
   → busca producto por yolo_class en el catálogo
   → useSaleCart.addItem({ product_id, qty: 1, unit_price })

5. CONFIRMAR VENTA
   Operador selecciona método de pago y confirma
   → useConfirmSale() en paralelo:
       POST /sales { items, payment_method, user_id }
       → API Gateway → vision-sales Lambda
       → DynamoDB transact_write (atómico):
           products: stock -= qty
           sales: PUT nueva venta
           inventory-movements: PUT movimiento OUT
       → 201 { id, total, tax }

       POST /detections { operator_id, camera_name, details[] }
       → API Gateway → vision-detections Lambda
       → DynamoDB: PUT sesión de auditoría

   → React Query invalida PRODUCTS + SALES + MOVEMENTS
   → carrito se limpia
   → navega a /operator/sales
```

---

## Dónde vive cada cosa

| Dato                           | Dónde se guarda                                   |
| ------------------------------ | ------------------------------------------------- |
| Sesión del usuario (token JWT) | `localStorage` del frontend                       |
| Catálogo de productos          | DynamoDB `vision-dev-products`                    |
| Ventas                         | DynamoDB `vision-dev-sales`                       |
| Imágenes de productos          | S3 `vision-dev-product-images`                    |
| Historial de detecciones IA    | DynamoDB `vision-dev-detections`                  |
| Movimientos de inventario      | DynamoDB `vision-dev-inventory-movements`         |
| Modelo YOLO (`yolov8.pt`)      | `vision-ai/models/` (local, no en cloud)          |
| Cámara seleccionada            | `electron-store` (local, persiste entre sesiones) |

---

## Proyectos

| Proyecto          | Tecnología                          | Dónde corre                                   |
| ----------------- | ----------------------------------- | --------------------------------------------- |
| `vision-frontend` | React 19 + TypeScript + Electron    | Máquina del operador (Windows)                |
| `vision-ai`       | Python + FastAPI + YOLOv8           | Máquina del operador (subproceso de Electron) |
| `vision-backend`  | AWS Lambda + API Gateway + DynamoDB | AWS us-east-1 (serverless)                    |
