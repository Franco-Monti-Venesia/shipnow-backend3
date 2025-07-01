# ShipNow API

API REST de logística desarrollada con **Node.js**, **Express** y **MongoDB** como proyecto final del curso **Backend III — Testing y Escalabilidad** de CoderHouse.

La API gestiona usuarios, pedidos, entregas y productos de una plataforma de envíos, integrando todos los conceptos del curso: arquitectura por capas, manejo de errores, logging, documentación, testing funcional, carga de archivos, performance y Docker.

---

## Tecnologías

| Capa | Tecnología |
|---|---|
| Runtime | Node.js 20 (ESModules) |
| Framework | Express 4 |
| Base de datos | MongoDB + Mongoose |
| Documentación | Swagger / OpenAPI 3.0 |
| Logging | Winston + DailyRotateFile |
| Testing | Mocha + Chai + Supertest |
| Archivos | Multer |
| Contenedores | Docker + Docker Compose |

---

## Arquitectura

El proyecto respeta la arquitectura por capas. Ninguna ruta accede directamente a la base de datos.

```
src/
├── config/         # Configuración (env, logger, swagger, multer)
├── constants/      # Constantes compartidas (roles, estados, prioridades)
├── controllers/    # Reciben la request y devuelven la response
├── services/       # Lógica de negocio
├── repositories/   # Acceso a MongoDB (Mongoose)
├── models/         # Esquemas de Mongoose
├── routes/         # Definición de endpoints
├── middlewares/    # Error handler, paginación
├── docs/           # Documentación Swagger por módulo
├── errors/         # AppError + diccionario de errores del dominio
└── utils/          # Generador de mocks
```

**Flujo de una request:**
```
Router → Controller → Service → Repository → Model (MongoDB)
```

---

## Variables de entorno

Copiá el archivo de ejemplo y completá los valores:

```bash
cp .env.example .env
```

| Variable | Requerida | Descripción | Default |
|---|---|---|---|
| `PORT` | ✅ | Puerto del servidor | — |
| `NODE_ENV` | ✅ | Entorno: `development` \| `test` \| `production` | — |
| `MONGODB_URI` | ✅ | URI de conexión a MongoDB | — |
| `LOG_LEVEL` | ❌ | Nivel de log de Winston | `debug` (dev) / `info` (prod) |
| `JWT_SECRET` | ❌ | Secreto para tokens JWT | — |
| `DEFAULT_PAGE_SIZE` | ❌ | Resultados por página por defecto | `20` |
| `MAX_PAGE_SIZE` | ❌ | Límite máximo de resultados por página | `100` |
| `EXTERNAL_SERVICE_URL` | ❌ | URL de servicios externos | — |

> ⚠️ La app **no arranca** si `PORT`, `NODE_ENV` o `MONGODB_URI` no están definidas. El proceso termina con un mensaje de error claro.

---

## Instalación y ejecución local

```bash
# 1. Clonar el repositorio
git clone https://github.com/Franco-Monti-Venesia/shipnow-final.git
cd shipnow-final

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editá .env con tu URI de MongoDB y demás valores

# 4. Iniciar en modo desarrollo
npm run dev

# 5. Iniciar en modo producción
npm start
```

---

## Correr los tests

Los tests usan una base de datos de prueba separada (`shipnow_test`) y la limpian automáticamente entre suites.

```bash
# Configurar variables para testing
cp .env.test.example .env.test
# Editá .env.test si es necesario (MONGODB_URI apunta a shipnow_test por defecto)

# Correr todos los tests
npm test
```

**Suites incluidas:**
- `health.test.js` — health check, campos, ausencia de datos sensibles
- `users.test.js` — CRUD, paginación, errores esperados
- `orders.test.js` — CRUD, paginación, filtros, cambio de status
- `upload.test.js` — carga de archivos, validaciones
- `mocks-logger-swagger.test.js` — mocks, logger, Swagger

---

## Acceder a Swagger

Con la API corriendo:

```
http://localhost:3000/api/docs
```

Swagger documenta los siguientes módulos:
- **Health** — `/api/health`
- **Users** — CRUD de usuarios
- **Orders** — CRUD de pedidos + cambio de estado
- **Deliveries** — CRUD de entregas + tracking
- **Products** — CRUD de productos
- **Uploads** — Documentos de usuarios y comprobantes de pedidos
- **Mocks** — Generación de datos de prueba *(solo dev/test)*
- **Logger** — Validación del sistema de logs *(solo dev/test)*

---

## Docker

### Construir la imagen

```bash
docker build -t shipnow-api .
```

La imagen usa **Node 20 Alpine** con build multi-stage: la etapa `builder` instala dependencias y la etapa `runner` contiene solo lo necesario para producción. El proceso corre con un usuario sin privilegios de root.

### Ejecutar solo el contenedor (con MongoDB externo)

```bash
docker run -d \
  --name shipnow \
  -p 3000:3000 \
  --env-file .env \
  shipnow-api
```

### Ejecutar con Docker Compose (recomendado)

Levanta la API **y** MongoDB juntos. La API espera a que MongoDB esté saludable antes de iniciar.

```bash
# Levantar todos los servicios
docker-compose up --build

# Levantar en segundo plano
docker-compose up -d --build

# Ver logs
docker-compose logs -f api

# Detener y eliminar contenedores
docker-compose down

# Detener y eliminar contenedores + volúmenes (borra datos de MongoDB)
docker-compose down -v
```

Variables que podés sobreescribir al usar Compose (con un `.env` en la raíz):

```env
PORT=3000
NODE_ENV=production
LOG_LEVEL=info
JWT_SECRET=tu_secreto_seguro
DEFAULT_PAGE_SIZE=20
MAX_PAGE_SIZE=100
```

> `MONGODB_URI` se configura automáticamente dentro del Compose apuntando al servicio `mongo`.

Una vez levantado, verificar:

```bash
curl http://localhost:3000/api/health
# → { "status": "ok", "env": "production", ... }
```

---

## Puerto de la API

La API corre en el puerto definido por `PORT` (default: **3000**).

---

## Endpoints principales

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/docs` | Swagger UI |
| `GET` | `/api/users` | Listar usuarios (paginado) |
| `POST` | `/api/users` | Crear usuario |
| `GET` | `/api/users/:uid` | Obtener usuario por ID |
| `DELETE` | `/api/users/:uid` | Eliminar usuario |
| `POST` | `/api/users/:uid/documents` | Subir documento a usuario |
| `GET` | `/api/orders` | Listar pedidos (paginado + filtros) |
| `POST` | `/api/orders` | Crear pedido |
| `PATCH` | `/api/orders/:oid/status` | Actualizar estado del pedido |
| `GET` | `/api/deliveries` | Listar entregas (paginado + filtros) |
| `POST` | `/api/deliveries` | Crear entrega |
| `PATCH` | `/api/deliveries/:did/status` | Actualizar estado de entrega |
| `GET` | `/api/mocks` | Preview de datos simulados *(dev/test)* |
| `POST` | `/api/mocks` | Insertar datos simulados *(dev/test)* |

La documentación completa de cada endpoint, con ejemplos de request/response, está en Swagger (`/api/docs`).

---

## Paginación

Los endpoints de listas soportan paginación:

```
GET /api/orders?page=1&limit=10&status=created
GET /api/users?page=2&limit=20
GET /api/deliveries?page=1&limit=5&status=pending
```

Respuesta:
```json
{
  "status": "success",
  "docs": [...],
  "total": 87,
  "page": 1,
  "limit": 10,
  "totalPages": 9,
  "hasNextPage": true,
  "hasPrevPage": false
}
```

---

## Logs y uploads

### Logs

Winston genera archivos en `logs/` con rotación diaria:

| Archivo | Contenido | Retención |
|---|---|---|
| `error-YYYY-MM-DD.log` | Solo errores | 14 días |
| `combined-YYYY-MM-DD.log` | Todos los niveles | 7 días |

Los archivos de log **no se suben al repositorio** y no se copian dentro de la imagen Docker. Al usar Docker Compose, se montan con un volumen (`./logs:/app/logs`) para persistir entre reinicios.

### Uploads

Los archivos subidos se guardan en `uploads/` con subdirectorios por tipo:
- `uploads/documents/` — documentos de usuarios
- `uploads/licenses/` — licencias
- `uploads/vouchers/` — comprobantes de pedidos/entregas

La carpeta `uploads/` **no se sube al repositorio** (excepto los `.gitkeep` que mantienen la estructura). En producción, se recomienda reemplazar por un servicio externo (S3, Cloudinary, etc.).

---

## Archivos que NO se suben al repositorio

| Archivo / Carpeta | Razón |
|---|---|
| `.env` / `.env.test` | Credenciales sensibles |
| `node_modules/` | Reinstalable con `npm install` |
| `logs/` | Generados en runtime |
| `uploads/documents/*` | Archivos de usuarios (runtime) |
| `uploads/licenses/*` | Archivos de usuarios (runtime) |
| `uploads/vouchers/*` | Archivos de usuarios (runtime) |
| `coverage/` | Reportes de cobertura |
| `.nyc_output/` | Datos internos de cobertura |

---

## Endpoints internos

| Endpoint | Entornos disponibles |
|---|---|
| `GET /api/health` | Todos |
| `GET /api/docs` | Todos |
| `GET /api/mocks` | `development`, `test` |
| `POST /api/mocks` | `development`, `test` |
| `GET /api/logs` | `development`, `test` |

En `NODE_ENV=production`, los endpoints de mocks y logs se deshabilitan automáticamente al iniciar el servidor.
