# vision-backend

Backend serverless del sistema Vision Minimarket. Gestiona usuarios, productos, categorías, ventas, inventario y sesiones de detección IA. Desplegado completamente en AWS con Terraform.

---

## Cómo funciona

```
┌──────────────────────────────────────────────────────────────────────┐
│                   vision-frontend  (Electron App)                    │
│                                                                      │
│   Login / Refresh  ──→  AWS Cognito SDK  (directo, sin backend)      │
│   Datos de negocio ──→  HTTPS + Bearer idToken                       │
└──────────────────────────────┬───────────────────────────────────────┘
                               │  HTTPS · Bearer idToken
                               ▼
┌──────────────────────────────────────────────────────────────────────┐
│              Amazon API Gateway  —  vision-dev-api                   │
│                                                                      │
│  Cognito Authorizer  →  valida el JWT en cada request                │
│                                                                      │
│  GET  /users                POST  /users                             │
│  GET  /users/{id}           PUT   /users/{id}                        │
│  DELETE /users/{id}                                                  │
│                                                                      │
│  GET  /products             POST  /products                          │
│  GET  /products/{id}        PUT   /products/{id}                     │
│  DELETE /products/{id}      POST  /products/upload-image             │
│                                                                      │
│  GET  /categories           POST  /categories                        │
│  GET  /categories/{id}      PUT   /categories/{id}                   │
│  DELETE /categories/{id}                                             │
│                                                                      │
│  GET  /sales                POST  /sales                             │
│  GET  /sales/{id}                                                    │
│                                                                      │
│  GET  /detections           POST  /detections                        │
│  GET  /detections/{id}                                               │
│                                                                      │
│  GET  /inventory-movements  POST  /inventory-movements               │
│  GET  /inventory-movements/{id}                                      │
└──────────────────────────────┬───────────────────────────────────────┘
                               │  Invoke
                               ▼
┌──────────────────────────────────────────────────────────────────────┐
│                 AWS Lambda  —  Python 3.12  ·  timeout 30s           │
│                                                                      │
│  vision-users.py            ← CRUD usuarios + sync Cognito           │
│  vision-products.py         ← CRUD productos + presigned URL S3      │
│  vision-categories.py       ← CRUD categorías                        │
│  vision-sales.py            ← ventas con transacción atómica         │
│  vision-detections.py       ← registro de sesiones de detección IA   │
│  vision-inventory-movements.py  ← ajustes manuales de stock          │
│  utils.py                   ← ok() · err() · paginate_*()            │
└──────────┬───────────────────────────────────────┬───────────────────┘
           │  DynamoDB                              │  S3 / Cognito
           ▼                                        ▼
┌──────────────────────────┐      ┌────────────────────────────────────┐
│  Amazon DynamoDB         │      │  Amazon S3                         │
│                          │      │  vision-dev-product-images         │
│  vision-dev-users        │      │  Presigned PUT (1h) para subir     │
│  vision-dev-products     │      │  imágenes directo desde frontend   │
│  vision-dev-categories   │      └────────────────────────────────────┘
│  vision-dev-sales        │
│    GSI: UserIdIndex      │      ┌────────────────────────────────────┐
│  vision-dev-detections   │      │  Amazon Cognito                    │
│    GSI: OperatorIdIndex  │      │  User Pool · grupos ADMIN/OPERADOR │
│  vision-dev-inventory-   │      │  JWT idToken (1h) · refresh (30d)  │
│    movements             │      └────────────────────────────────────┘
│    GSI: UserIdIndex      │
└──────────────────────────┘
```

### Flujo de venta — transacción atómica

```
POST /sales  { items: [{product_id, qty, unit_price}], payment_method, user_id }
         │
         ├─ Cognito Authorizer valida el JWT
         │
         └─ vision-sales.py
                  │
                  ├─ _process_items()  →  calcula subtotales
                  │
                  └─ DynamoDB transact_write_items()  ← TODO o NADA
                           │
                           ├─ products table   →  stock -= qty  (ConditionExpression: stock >= qty)
                           ├─ sales table      →  PUT nueva venta con total + tax
                           └─ inventory-movements  →  PUT movimiento OUT

Si stock insuficiente → TransactionCanceledException → 400 error
Si éxito → 201 { id, total, tax, details... }
```

### Flujo de imagen de producto

```
POST /products/upload-image  { filename, contentType }
         │
         └─ vision-products.py
                  │
                  └─ S3 generate_presigned_url() válida 1 hora
                           │
                           ▼
                  Frontend hace PUT directo a S3 con el binario
                  (no pasa por Lambda ni API Gateway)
                           │
                           ▼
                  Frontend guarda image_url en el producto
```

---

## Archivos

```
vision-backend/
│
├── lambdas/                              ← código Python de las funciones
│   ├── utils.py                          ← helpers compartidos por todos los lambdas
│   ├── vision-users.py                   ← CRUD usuarios + sync Cognito
│   ├── vision-products.py               ← CRUD productos + imágenes S3
│   ├── vision-categories.py             ← CRUD categorías
│   ├── vision-sales.py                  ← ventas con transacción atómica
│   ├── vision-detections.py             ← sesiones de detección IA
│   └── vision-inventory-movements.py    ← movimientos de inventario
│
├── apigateway/                           ← Terraform: API + integraciones Lambda
│   ├── vision-apigateway.tf              ← REST API, Cognito authorizer, stage dev
│   ├── vision-users.tf                  ← recursos y métodos /users
│   ├── vision-products.tf               ← recursos y métodos /products
│   ├── vision-categories.tf             ← recursos y métodos /categories
│   ├── vision-sales.tf                  ← recursos y métodos /sales
│   ├── vision-detections.tf             ← recursos y métodos /detections
│   └── vision-inventory-movements.tf    ← recursos y métodos /inventory-movements
│
├── dynamodb/                             ← Terraform: tablas + GSIs
│   ├── vision-users.tf
│   ├── vision-products.tf
│   ├── vision-categories.tf
│   ├── vision-sales.tf                  ← GSI: UserIdIndex
│   ├── vision-detections.tf             ← GSI: OperatorIdIndex
│   ├── vision-inventory-movements.tf    ← GSI: UserIdIndex
│   ├── variables.tf
│   └── outputs.tf
│
├── cognito/
│   └── vision-cognito.tf                ← User Pool, App Client, grupos ADMIN/OPERADOR
│
├── s3/
│   └── vision-s3.tf                     ← bucket de imágenes + política de lectura pública
│
├── iam/
│   └── vision-iam.tf                    ← rol de ejecución Lambda con permisos a DynamoDB, S3, Cognito
│
├── main.tf                              ← orquesta todos los módulos
├── providers.tf                         ← proveedor AWS + versiones Terraform
├── variables.tf                         ← region, environment, project_name
└── outputs.tf                           ← api_url, cognito IDs, bucket name
```

---

### `lambdas/utils.py`

Helpers compartidos por todos los Lambdas.

| Función                                          | Qué hace                                      |
| ------------------------------------------------ | --------------------------------------------- |
| `ok(body, status=200)`                           | Formatea respuesta exitosa con headers CORS   |
| `err(message, status=400)`                       | Formatea respuesta de error                   |
| `to_decimal(value)`                              | Convierte int/float a `Decimal` para DynamoDB |
| `paginate_scan(table, limit, cursor)`            | Scan paginado con cursor base64               |
| `paginate_query(table, limit, cursor, **kwargs)` | Query GSI paginado                            |

Todos los endpoints usan `ok()` / `err()`. El `DecimalEncoder` interno serializa `Decimal` a JSON automáticamente.

---

### `lambdas/vision-users.py`

CRUD de usuarios manteniendo sincronía entre DynamoDB (perfil) y Cognito (autenticación).

Al **crear**:

1. `admin_create_user()` en Cognito — sin email de bienvenida (`MessageAction='SUPPRESS'`)
2. `admin_set_user_password()` con `Permanent=True` — no requiere cambio de contraseña
3. `admin_add_user_to_group()` — asigna rol (`ADMIN` o `OPERADOR`)
4. `put_item()` en DynamoDB con el perfil

Al **cambiar rol**: remueve del grupo anterior y agrega al nuevo en Cognito.

---

### `lambdas/vision-products.py`

CRUD de productos + gestión de imágenes en S3.

`POST /products/upload-image` genera una presigned URL de S3 válida 1 hora. El frontend sube la imagen directamente a S3 sin pasar por Lambda.
Al actualizar o eliminar un producto, llama `delete_s3_object()` para evitar archivos huérfanos.

---

### `lambdas/vision-categories.py`

CRUD simple de categorías. Sin lógica adicional.

---

### `lambdas/vision-sales.py`

Crea ventas usando `transact_write_items` de DynamoDB — todo ocurre atómicamente o nada.

Funciones internas:

- `_process_items()` — construye los objetos de transacción para cada ítem del carrito
- `_build_transaction_item()` — genera el `Update` con `ConditionExpression: stock >= qty`
- `_build_sale_detail_dynamo()` — formatea el detalle de la venta para DynamoDB

IVA: `subtotal × 0.18 = tax`, `subtotal + tax = total`.

---

### `lambdas/vision-detections.py`

Registra sesiones de detección IA para auditoría. Cada registro incluye `operator_id`, `camera_name`, `started_at`, `ended_at`, `duration_seconds` y el array `details[]` con cada producto detectado, su confianza y `tracking_id`.

---

### `lambdas/vision-inventory-movements.py`

Registra movimientos de stock (entradas y salidas manuales). Actualiza el `stock` del producto en la tabla de productos.

---

### `apigateway/vision-apigateway.tf`

Define la REST API, el Cognito Authorizer, el stage `dev` y empaqueta los Lambdas en `.zip` para el despliegue.

---

### `apigateway/vision-*.tf`

Uno por dominio. Define los recursos (`/users`, `/users/{id}`) y métodos HTTP con su integración Lambda y configuración de CORS.

---

### `dynamodb/vision-*.tf`

Uno por tabla. Define la tabla con su `hash_key` y los GSIs necesarios:

- `sales` → `UserIdIndex` (filtra ventas por operador)
- `detections` → `OperatorIdIndex` (filtra detecciones por operador)
- `inventory-movements` → `UserIdIndex` (filtra movimientos por usuario)

---

### `cognito/vision-cognito.tf`

Crea el User Pool, el App Client y los grupos `ADMIN` y `OPERADOR`. El frontend lee `cognito:groups[0]` del JWT para determinar el rol del usuario.

---

### `s3/vision-s3.tf`

Bucket de imágenes de productos con política de lectura pública. Las subidas usan presigned URLs generadas por Lambda.

---

### `iam/vision-iam.tf`

Rol de ejecución para todos los Lambdas con permisos a DynamoDB, S3, Cognito y CloudWatch Logs.

---

### `main.tf`

Orquesta todos los módulos Terraform pasando los outputs de unos como inputs de otros (ej: `table_arns` de DynamoDB → IAM → API Gateway).

---

### `variables.tf`

| Variable       | Default             | Descripción                                |
| -------------- | ------------------- | ------------------------------------------ |
| `aws_region`   | `us-east-1`         | Región AWS                                 |
| `environment`  | `dev`               | Sufijo de entorno para nombres de recursos |
| `project_name` | `minimarket-vision` | Prefijo de proyecto                        |

---

### `outputs.tf`

Expone los valores necesarios para configurar el frontend:

```
api_url                → VITE_API_BASE_URL
cognito_user_pool_id   → VITE_COGNITO_USER_POOL_ID
cognito_client_id      → VITE_COGNITO_CLIENT_ID
s3_bucket_name         → VITE_S3_BUCKET_NAME
```

---

## Variables de entorno de cada Lambda

Cada Lambda recibe sus variables via Terraform en `vision-apigateway.tf`:

| Variable                         | Lambda                                             | Descripción                                |
| -------------------------------- | -------------------------------------------------- | ------------------------------------------ |
| `TABLE_NAME`                     | users, products, categories, detections, movements | Tabla DynamoDB principal                   |
| `SALES_TABLE_NAME`               | vision-sales                                       | Tabla de ventas                            |
| `PRODUCTS_TABLE_NAME`            | vision-sales, vision-inventory-movements           | Tabla de productos (para actualizar stock) |
| `INVENTORY_MOVEMENTS_TABLE_NAME` | vision-sales                                       | Tabla de movimientos                       |
| `BUCKET_NAME`                    | vision-products                                    | Bucket S3                                  |
| `COGNITO_USER_POOL_ID`           | vision-users                                       | Pool ID para gestión de usuarios           |

---

## Despliegue

```bash
# Configurar credenciales AWS
aws configure

# Inicializar Terraform
terraform init

# Ver cambios antes de aplicar
terraform plan -var="environment=dev"

# Desplegar
terraform apply -var="environment=dev"

# Ver outputs (URL API, IDs Cognito)
terraform output

# Destruir (solo dev/test)
terraform destroy -var="environment=dev"
```

### Actualizar un Lambda sin terraform apply

```bash
cd lambdas
Compress-Archive -Path @("vision-sales.py","utils.py") -DestinationPath deploy.zip -Force
aws lambda update-function-code --function-name vision-sales-dev --zip-file fileb://deploy.zip
```
