# vision-ai

Servidor local de inferencia con YOLOv8. Corre como subproceso de Electron en `localhost:8765`.

---

## Cómo funciona

```
┌──────────────────────────────────────────────────────┐
│              Frontend  (Electron / React)            │
│                                                      │
│   canvas.toDataURL() → base64 JPEG → electronAPI     │
└──────────────────────────┬───────────────────────────┘
                           │
                           │  POST /detect
                           │  { frame: base64,
                           │    confidence: 0.5,
                           │    use_tracking: bool }
                           ▼
┌──────────────────────────────────────────────────────────────────────┐
│           vision-ai-server.exe  ·  FastAPI  ·  localhost:8765        │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  GET /cameras                                                        │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │  cv2.VideoCapture(0, 1, 2, 3)  —  DirectShow (Windows)         │  │
│  │  Prueba cada índice. Si la cámara abre → la incluye.           │  │
│  └────────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  POST /detect                                                        │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │  decode_frame()                                                │  │
│  │  base64 string ──→ bytes ──→ numpy ndarray                     │  │
│  │                                                                │  │
│  │  use_tracking: false  ──→  model.predict()                     │  │
│  │  ┌──────────────────────────────────────────────────────────┐  │  │
│  │  │  Sin memoria entre frames. Cada frame se analiza solo.   │  │  │
│  │  │  Retorna: { class_name, confidence, bbox }               │  │  │
│  │  └──────────────────────────────────────────────────────────┘  │  │
│  │                                                                │  │
│  │  use_tracking: true   ──→  model.track(persist=True)           │  │
│  │  ┌──────────────────────────────────────────────────────────┐  │  │
│  │  │  Con memoria. Recuerda qué objeto es cuál entre frames.  │  │  │
│  │  │  Asigna un tracking_id estable por objeto físico.        │  │  │
│  │  │  Retorna: { class_name, confidence, bbox, tracking_id }  │  │  │
│  │  └──────────────────────────────────────────────────────────┘  │  │
│  └────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────┘
                           │
                           │  { detections: [...], processing_time_ms }
                           ▼
┌──────────────────────────────────────────────────────┐
│              Frontend  —  useDetectionLoop           │
│                                                      │
│   Agrupa por clase  ·  deduplica por tracking_id     │
│   → agrega al carrito (useSaleCart)                  │
└──────────────────────────────────────────────────────┘
```

### ¿Cómo el mismo producto cuenta como 1 con cantidad 2?

YOLO detecta **cada instancia física por separado**. Si hay 2 botellas en el frame:

```
YOLO devuelve:
  { class_name: "coca-cola", tracking_id: "1" }  ← botella izquierda
  { class_name: "coca-cola", tracking_id: "2" }  ← botella derecha

El frontend agrupa por clase:
  coca-cola × 2
```

En el siguiente frame, los mismos IDs vuelven a aparecer → el frontend los ignora (ya están en el carrito).

---

## Archivos

```
vision-ai/
├── main.py
├── api/
│   ├── server.py
│   ├── schemas.py
│   └── routes/
│       ├── health.py
│       ├── detection.py
│       └── cameras.py
├── inference/
│   ├── model.py
│   ├── detector.py
│   ├── tracker.py
│   └── frame_utils.py
├── camera/
│   └── camera_service.py
├── models/
│   └── yolov8.pt
└── vision-ai-server.spec
```

### `main.py`

Entry point para el `.exe`. Solo lanza `uvicorn` con la app FastAPI.
PyInstaller necesita un script raíz — no puede tomar un módulo (`api.server`) como entrada directamente.

---

### `api/server.py`

Crea la app FastAPI. Al arrancar:

- Llama a `get_model()` para cargar el modelo antes de aceptar requests (warmup).
- Configura CORS para aceptar peticiones desde `localhost:5173`, `app://.` y `file://`.

---

### `api/schemas.py`

Define los tipos de datos de cada request y response con Pydantic:

| Modelo            | Qué es                                                                                                |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| `DetectRequest`   | Llega en `POST /detect`: `frame` (base64), `confidence` (default 0.5), `use_tracking` (default false) |
| `DetectionResult` | Una detección: `class_name`, `confidence`, `bbox [x1,y1,x2,y2]`, `tracking_id?`                       |
| `DetectResponse`  | Respuesta de `/detect`: lista de detecciones + `processing_time_ms`                                   |
| `CameraInfo`      | Una cámara: `id`, `label`, `type` (integrated / usb / ip)                                             |

---

### `api/routes/health.py`

`GET /health` → `{ status: "ok" }`.
Sirve para verificar que el servidor está corriendo antes de mandar frames.

---

### `api/routes/detection.py`

`POST /detect` — el route principal.

1. Decodifica el frame (base64 → ndarray).
2. Según `use_tracking`, llama a `detect()` o `track()`.
3. Devuelve las detecciones con el tiempo de procesamiento.

---

### `api/routes/cameras.py`

`GET /cameras` → lista de cámaras disponibles.
Delega a `camera_service.list_cameras()`.

---

### `inference/model.py`

Carga `yolov8.pt` **una sola vez** al arrancar y lo guarda en memoria.
Todos los requests reutilizan la misma instancia — cargar el modelo en cada request añadiría ~3s por llamada.
Cuando corre como `.exe`, usa `sys._MEIPASS` para encontrar el modelo dentro del bundle.

---

### `inference/detector.py`

Ejecuta `YOLO.predict(frame)`.
Sin memoria entre frames. Retorna `[{ class_name, confidence, bbox }]`.

---

### `inference/tracker.py`

Ejecuta `YOLO.track(frame, persist=True)`.
Recuerda objetos entre frames y asigna un `tracking_id` estable por objeto físico.
Retorna `[{ class_name, confidence, bbox, tracking_id }]`.

---

### `inference/frame_utils.py`

Convierte el base64 que llega por HTTP a un `numpy ndarray` que YOLO puede procesar.

```
base64 string → bytes → np.frombuffer → cv2.imdecode → ndarray
```

Si el binario no es una imagen válida, lanza `ValueError` → el route devuelve HTTP 400.

---

### `camera/camera_service.py`

Prueba índices 0–3 con `cv2.VideoCapture` para detectar cámaras conectadas.

- Índice 0 → cámara integrada
- Índices 1–3 → cámaras USB externas
- URLs `rtsp://` o `http://` → cámaras IP

---

### `models/yolov8.pt`

Pesos del modelo entrenado (~6MB). No se commitea en git — se distribuye por separado y se copia aquí antes de compilar.

---

### `vision-ai-server.spec`

Configuración de PyInstaller para generar el `.exe`.
Declara los hidden imports que PyInstaller no detecta solo (uvicorn, fastapi, ultralytics, torch) e incluye `models/yolov8.pt` dentro del ejecutable.

---

## Desarrollo

```bash
pip install -r requirements.txt
python -m api.server
# → http://127.0.0.1:8765
# → Docs: http://127.0.0.1:8765/docs
```

## Compilar

```bash
# Desde vision-frontend:
npm run build:ai
# → vision-frontend/resources/vision-ai-server.exe
```

> La compilación tarda 10–20 minutos. El `.exe` pesa ~500MB–1GB porque incluye PyTorch y CUDA.
