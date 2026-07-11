# vision-frontend

App de escritorio React + Electron para gestión del minimarket. Integra detección visual por cámara, ventas, inventario y usuarios en dos perfiles: **Admin** y **Operador**.

---


## Cómo funciona

```
┌──────────────────────────────────────────────────────────────────────┐
│                   Usuario  (Admin / Operador)                        │
│                                                                      │
│   email + password  ──→  AWS Cognito SDK  ──→  idToken + role        │
└──────────────────────────────┬───────────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────────┐
│              React App  ·  Vite + TypeScript                         │
├────────────────────────────────┬─────────────────────────────────────┤
│  features/admin/               │  features/operator/                 │
│  ┌──────────────────────────┐  │  ┌─────────────────────────────┐    │
│  │  Dashboard               │  │  │  Dashboard                  │    │
│  │  Users · Products        │  │  │  Sales Workspace            │    │
│  │  Categories · Sales      │  │  │    useDetectionLoop         │    │
│  │  Detections · Inventory  │  │  │    useSaleCart              │    │
│  │  Movements · Settings    │  │  │    useCamera                │    │
│  └──────────────────────────┘  │  │    useConfirmSale           │    │
│                                │  │  Inventory (read-only)      │    │
│                                │  │  Movements                  │    │
│                                │  └─────────────────────────────┘    │
└────────────────┬───────────────┴──────────────────┬──────────────────┘
                 │                                  │
                 │  HTTPS + JWT Bearer              │  IPC (ipcRenderer.invoke)
                 ▼                                  ▼
┌──────────────────────────┐   ┌──────────────────────────────────────┐
│  AWS API Gateway         │   │  Electron Main Process  (Node.js)    │
│  vision-backend          │   │                                      │
│                          │   │  app.js        → spawn AI server     │
│  GET  /products          │   │  window.js     → BrowserWindow       │
│  GET  /sales             │   │  handlers.js   → registra IPC        │
│  POST /sales             │   │  camera.ipc.js → llama GET /cameras  │
│  GET  /users             │   │  ai.ipc.js     → llama POST /detect  │
│  ...                     │   │                                      │
└──────────────────────────┘   │  preload/index.js                    │
                               │  contextBridge → window.electronAPI  │
                               └──────────────────┬───────────────────┘
                                                  │  HTTP localhost:8765
                                                  ▼
                               ┌──────────────────────────────────────┐
                               │  vision-ai-server.exe                │
                               │  FastAPI · YOLOv8 · localhost:8765   │
                               │                                      │
                               │  GET  /cameras  → lista cámaras      │
                               │  POST /detect   → { detections,      │
                               │                     tracking_id }    │
                               └──────────────────────────────────────┘
```

### Flujo del Operador — detección y venta

```
Operador abre /operator/sales/new
         │
         ├─ useCamera()  →  MediaStream de la cámara seleccionada
         │
         └─ useDetectionLoop()  (cada 500ms)
                  │
                  ├─ canvas.toDataURL() → base64 JPEG
                  ├─ electronAPI.ai.detect(frame) → IPC → POST /detect
                  ├─ filtra confidence < 0.5
                  ├─ verifica tracking_id en Set (no duplicar)
                  ├─ busca producto por yolo_class
                  └─ useSaleCart.addItem() → agrega al carrito

Operador confirma venta
         │
         └─ useConfirmSale()
                  ├─ POST /sales  → vision-backend
                  └─ POST /detections → registra sesión de detección
```

---

## Archivos

```
vision-frontend/
├── electron/
│   ├── main/
│   │   ├── index.js              ← entry point de Electron
│   │   ├── window.js             ← config de BrowserWindow (tamaño, ícono)
│   │   └── app.js                ← spawn / kill vision-ai-server.exe
│   ├── preload/
│   │   └── index.js              ← expone window.electronAPI al renderer
│   └── ipc/
│       ├── handlers.js           ← registra todos los handlers IPC
│       ├── camera.ipc.js         ← IPC: llama GET /cameras al AI server
│       └── ai.ipc.js             ← IPC: llama POST /detect al AI server
│
├── src/
│   ├── main.tsx                  ← punto de entrada React
│   ├── main.scss                 ← estilos globales
│   │
│   ├── app/
│   │   ├── router/               ← AdminRoutes · OperatorRoutes · ProtectedRoute
│   │   ├── layouts/              ← AdminLayout · OperatorLayout · AuthLayout
│   │   ├── store/
│   │   │   ├── auth.store.ts     ← Zustand: usuario autenticado + rol
│   │   │   └── ui.store.ts       ← Zustand: sidebar · título de página
│   │   └── providers/            ← QueryClient · Toaster
│   │
│   ├── shared/
│   │   ├── api/
│   │   │   ├── http.ts           ← Axios con interceptor JWT + refresh 401
│   │   │   ├── auth.ts           ← Cognito SDK: login · refresh · signOut
│   │   │   ├── endpoints.ts      ← URLs de cada recurso del backend
│   │   │   ├── query-keys.ts     ← QUERY_KEYS.* para TanStack Query
│   │   │   ├── config.ts         ← variables de entorno (VITE_*)
│   │   │   └── sales.service.ts  ← llamadas HTTP a /sales
│   │   ├── components/           ← Button · DataTable · Spinner · Modal · DashboardView
│   │   ├── constants/            ← routes.ts (ROUTES.ADMIN.* / ROUTES.OPERATOR.*)
│   │   ├── hooks/
│   │   │   ├── useAuth.ts        ← acceso al auth.store
│   │   │   ├── useSales.ts       ← useQuery + useMutation para /sales
│   │   │   ├── useConfirm.ts     ← diálogo de confirmación reutilizable
│   │   │   ├── useDebounce.ts    ← debounce de valores reactivos
│   │   │   └── usePageTitle.ts   ← actualiza el título de la página
│   │   ├── types/                ← interfaces TypeScript de todos los modelos
│   │   └── utils/                ← currency · date · storage utils
│   │
│   ├── features/
│   │   ├── auth/                 ← LoginPage
│   │   ├── admin/
│   │   │   ├── dashboard/        ← métricas globales
│   │   │   ├── users/            ← CRUD usuarios
│   │   │   ├── products/         ← CRUD productos + imágenes S3
│   │   │   ├── categories/       ← CRUD categorías
│   │   │   ├── sales/            ← todas las ventas
│   │   │   ├── detections/       ← auditoría de sesiones IA
│   │   │   ├── inventory/        ← stock + ajustes
│   │   │   ├── movements/        ← log de movimientos
│   │   │   └── settings/         ← configuración
│   │   └── operator/
│   │       ├── dashboard/        ← métricas del operador
│   │       ├── sales/            ← workspace: cámara + carrito + venta
│   │       │   └── hooks/
│   │       │       ├── useCamera.ts         ← enumera y abre cámaras
│   │       │       ├── useDetectionLoop.ts  ← polling 500ms → YOLO → carrito
│   │       │       ├── useSaleCart.ts       ← estado del carrito
│   │       │       └── useConfirmSale.ts    ← POST /sales + POST /detections
│   │       ├── inventory/        ← stock (solo lectura)
│   │       └── movements/        ← movimientos del operador
│   │
│   └── assets/
│       ├── images/logo.webp
│       └── data/dataset.yaml     ← nombres de clases YOLO
│
├── public/
│   ├── icon.ico                  ← ícono del .exe y la ventana
│   └── icon.png                  ← favicon en modo dev
│
├── resources/
│   └── vision-ai-server.exe      ← servidor AI compilado (generado, no commitear)
│
├── docs/
│   └── architecture.png          ← diagrama de arquitectura
│
├── scripts/
│   └── generate-icons.mjs        ← convierte logo.webp → icon.ico + icon.png
│
├── package.json
├── vite.config.ts
└── tsconfig.json
```

---

### `electron/main/index.js`

Entry point de Electron. Crea la ventana principal y registra los IPC handlers.

---

### `electron/main/window.js`

Configura el `BrowserWindow`: tamaño (1440×900), ícono, preload script y opciones de seguridad.

---

### `electron/main/app.js`

Hace spawn del proceso `vision-ai-server.exe` al arrancar la app y lo mata al cerrarla.

---

### `electron/preload/index.js`

Expone `window.electronAPI` al renderer via `contextBridge`. Sin esto, el renderer no puede hablar con Electron ni con el AI server.

```
window.electronAPI = {
  camera: { list(), getSaved(), save() }
  ai:     { health(), detect(frame) }
  app:    { getVersion(), getSettings(), saveSettings() }
}
```

---

### `electron/ipc/handlers.js`

Registra todos los `ipcMain.handle()` en un solo lugar para mantener `index.js` limpio.

---

### `electron/ipc/camera.ipc.js`

Handler IPC para `camera:list`. Llama `GET /cameras` al AI server y retorna la lista al renderer.

---

### `electron/ipc/ai.ipc.js`

Handler IPC para `ai:detect` y `ai:health`. Retransmite las llamadas HTTP al AI server (localhost:8765).

---

### `src/app/store/auth.store.ts`

Estado global de autenticación con Zustand. Guarda el usuario y su rol. Persiste en `localStorage` para sobrevivir recargas.

---

### `src/app/store/ui.store.ts`

Estado global de UI: visibilidad del sidebar, título de página actual.

---

### `src/app/router/`

Define las rutas de Admin y Operador. `ProtectedRoute` bloquea el acceso según `isAuthenticated` y `role`.

---

### `src/shared/api/http.ts`

Cliente Axios con interceptor que adjunta el JWT en cada request y hace refresh automático al recibir un 401.

---

### `src/shared/api/auth.ts`

Autenticación con AWS Cognito SDK: `login()`, `refreshSession()`, `signOut()`. Lee el rol del usuario desde `cognito:groups` del JWT.

---

### `src/shared/api/query-keys.ts`

Constantes `QUERY_KEYS.*` para TanStack Query. Garantiza que `invalidateQueries` funcione correctamente al mutar datos.

---

### `src/shared/hooks/useSales.ts`

`useQuery` para listar ventas (filtra por `user_id` si el usuario es Operador) y `useMutation` para crear ventas con invalidación de caché automática.

---

### `src/features/operator/sales/hooks/useDetectionLoop.ts`

Loop principal del workspace. Cada 500ms:

1. Captura frame del video con `canvas.toDataURL`.
2. Manda a `electronAPI.ai.detect()` vía IPC.
3. Filtra por confianza y deduplica por `tracking_id`.
4. Agrega productos nuevos al carrito.

---

### `src/features/operator/sales/hooks/useSaleCart.ts`

Estado local del carrito durante una sesión de venta. Calcula `subtotal`, `tax` (IGV 18%) y `total`.

---

### `src/features/operator/sales/hooks/useCamera.ts`

Enumera cámaras disponibles consultando al AI server (`/cameras`) y a `navigator.mediaDevices`. Persiste la selección con `electron-store`.

---

### `src/features/operator/sales/hooks/useConfirmSale.ts`

Cierra la sesión de venta: hace `POST /sales` y `POST /detections` en paralelo, luego limpia el carrito.

---

## Variables de entorno

Archivo `.env` en la raíz del proyecto:

| Variable                    | Descripción                          |
| --------------------------- | ------------------------------------ |
| `VITE_API_BASE_URL`         | URL del API Gateway AWS              |
| `VITE_COGNITO_USER_POOL_ID` | ID del User Pool Cognito             |
| `VITE_COGNITO_CLIENT_ID`    | App Client ID de Cognito             |
| `VITE_S3_BUCKET_NAME`       | Bucket S3 para imágenes de productos |

---

## Desarrollo

```bash
npm install

# Solo React (sin Electron ni AI)
npm run dev
# → http://localhost:5173

# Electron completo
npm run electron:dev
# El AI server debe estar corriendo en localhost:8765
```

## Compilar

```bash
# Build del servidor AI (Python → .exe)
npm run build:ai

# Build del instalador Electron (NSIS)
npm run electron:build
# → release/
```
