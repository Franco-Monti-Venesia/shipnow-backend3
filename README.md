# ShipNow API — Módulo 8: Performance, Escalabilidad y Docker

API REST para gestión de envíos construida con Node.js, Express y MongoDB.
Proyecto acumulativo del curso **Backend III — CoderHouse**.

---

## Índice

1. [Variables de entorno](#variables-de-entorno)
2. [Correr la API localmente](#correr-la-api-localmente)
3. [Correr los tests](#correr-los-tests)
4. [Acceder a Swagger](#acceder-a-swagger)
5. [Docker — construir la imagen](#docker--construir-la-imagen)
6. [Docker — ejecutar el contenedor](#docker--ejecutar-el-contenedor)
7. [Puerto de la API](#puerto-de-la-api)
8. [Archivos que NO deben subirse al repo](#archivos-que-no-deben-subirse-al-repo)
9. [Logs y uploads](#logs-y-uploads)
10. [Endpoints internos (mocks y logs)](#endpoints-internos-mocks-y-logs)
11. [Health check](#health-check)
12. [Paginación](#paginación)

---

## Variables de entorno

Copiá el archivo de ejemplo y completá los valores:

```bash
cp .env.example .env
```

| Variable | Requerida | Descripción | Ejemplo |
|---|---|---|---|
| `PORT` | ✅ | Puerto del servidor | `3000` |
| `NODE_ENV` | ✅ | Entorno de ejecución | `development` \| `test` \| `production` |
| `MONGODB_URI` | ✅ | URI de conexión a MongoDB | `mongodb://localhost:27017/shipnow` |
| `LOG_LEVEL` | ❌ | Nivel de logging de Winston | `debug` \| `info` \| `error` |
| `JWT_SECRET` | ❌ | Secreto para tokens JWT (módulos futuros) | string aleatorio ≥ 32 chars |
| `DEFAULT_PAGE_SIZE` | ❌ | Resultados por página por defecto | `20` |
| `MAX_PAGE_SIZE` | ❌ | Límite máximo de resultados por página | `100` |
| `EXTERNAL_SERVICE_URL` | ❌ | URL de servicios externos integrados | — |

> ⚠️ **La app no arranca si `PORT`, `NODE_ENV` o `MONGODB_URI` no están definidas.** Se muestra un error claro en consola y el proceso termina con código 1.

---

## Correr la API localmente

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env
# Editar .env con tu URI de MongoDB y demás valores

# 3. Iniciar en modo desarrollo
npm run dev

# 4. Iniciar en modo producción
npm start
```

---

## Correr los tests

```bash
# Asegurate de que .env tenga NODE_ENV=test y una MONGODB_URI válida
npm test
```

Los tests usan una base de datos de prueba separada y la limpian automáticamente entre cada suite.

---

## Acceder a Swagger

Con la API corriendo, abrí en el navegador:

```
http://localhost:3000/api/docs
```

La documentación está disponible en **todos los entornos** (development, test y production).

---

## Docker — construir la imagen

```bash
docker build -t shipnow-api .
```

La imagen usa Node 20 Alpine y un **build multi-stage** para mantener la imagen final liviana (sin devDependencies ni archivos de desarrollo).

---

## Docker — ejecutar el contenedor

```bash
# Opción A — Pasar variables con --env-file (recomendado)
docker run -d \
  --name shipnow \
  -p 3000:3000 \
  --env-file .env \
  shipnow-api

# Opción B — Pasar variables individualmente
docker run -d \
  --name shipnow \
  -p 3000:3000 \
  -e PORT=3000 \
  -e NODE_ENV=production \
  -e MONGODB_URI=mongodb://host.docker.internal:27017/shipnow \
  -e LOG_LEVEL=info \
  shipnow-api
```

Una vez levantado, verificar que la API responde:

```bash
curl http://localhost:3000/api/health
```

---

## Puerto de la API

La API corre en el puerto definido por la variable `PORT` (default: **3000**).

El Dockerfile expone el puerto `3000`. Si usás otro puerto, ajustá `-p <host>:3000` en el `docker run`.

---

## Archivos que NO deben subirse al repo

Los siguientes archivos y carpetas están excluidos vía `.gitignore` y `.dockerignore`:

| Archivo / Carpeta | Razón |
|---|---|
| `.env` | Contiene credenciales y valores sensibles |
| `node_modules/` | Dependencias reinstalables con `npm install` |
| `logs/` | Generados en runtime por Winston |
| `uploads/` | Archivos subidos por usuarios en runtime |
| `coverage/` | Reportes de cobertura generados por los tests |
| `.nyc_output/` | Datos internos de nyc/c8 |

---

## Logs y uploads

### Logs

Winston genera dos tipos de archivos de log en `logs/`:

- `error-YYYY-MM-DD.log` — solo errores, rotación diaria, retención 14 días
- `combined-YYYY-MM-DD.log` — todos los niveles, rotación diaria, retención 7 días

Los archivos de log **no deben subirse al repositorio** ni copiarse dentro de la imagen Docker. En el contenedor, los logs se escriben dentro de `/app/logs/` (carpeta creada automáticamente con permisos del usuario `shipnow`).

Para persistir logs entre reinicios del contenedor, montá un volumen:

```bash
docker run -d \
  -v $(pwd)/logs:/app/logs \
  --env-file .env \
  -p 3000:3000 \
  shipnow-api
```

### Uploads

Los archivos subidos (documentos, licencias, vouchers) se guardan en `uploads/`. Esta carpeta **no debe subirse al repositorio** y no debe usarse como almacenamiento permanente en producción. Para producción, integrar un servicio externo (S3, Cloudinary, etc.).

---

## Endpoints internos (mocks y logs)

| Endpoint | Disponible en |
|---|---|
| `GET /api/mocks/*` | `development` y `test` únicamente |
| `GET /api/logs` | `development` y `test` únicamente |
| `GET /api/docs` (Swagger) | Todos los entornos |
| `GET /api/health` | Todos los entornos |

**Criterio:** Los endpoints de mocks y logs son herramientas de desarrollo/testing. No tienen utilidad legítima en producción y representan un riesgo innecesario de exposición de datos internos. Se deshabilitan automáticamente cuando `NODE_ENV=production`.

---

## Health check

```http
GET /api/health
```

Respuesta exitosa (200):

```json
{
  "status": "ok",
  "env": "development",
  "uptime": "42s",
  "timestamp": "2025-01-15T10:30:00.000Z",
  "services": {
    "database": "connected"
  }
}
```

Si la base de datos no está disponible, devuelve `503` con `"status": "degraded"`.

> El endpoint **no expone** URIs de conexión, secrets, passwords ni paths internos del sistema.

---

## Paginación

Los endpoints que devuelven listas (`/api/users`, `/api/orders`, `/api/deliveries`) soportan paginación mediante query params:

| Param | Default | Máximo | Descripción |
|---|---|---|---|
| `page` | `1` | — | Página actual |
| `limit` | `20` | `100` | Resultados por página |

Además, `/api/orders` y `/api/deliveries` soportan filtros:

```
GET /api/orders?page=1&limit=10&status=created&customer=<id>
GET /api/deliveries?page=2&limit=5&status=pending
```

Respuesta de ejemplo:

```json
{
  "status": "success",
  "docs": [...],
  "total": 87,
  "page": 2,
  "limit": 10,
  "totalPages": 9,
  "hasNextPage": true,
  "hasPrevPage": true
}
```
