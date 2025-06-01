# ShipNow API

API REST de logística desarrollada progresivamente en el curso Backend III de CoderHouse.

## Contenido del proyecto

| Módulo | Tema |
|---|---|
| Módulo 1 | Arquitectura por capas: Controller → Service → Repository |
| Módulo 2 | Mocking y carga de datos de prueba |
| Módulo 3 | Manejo profesional de errores (AppError + diccionario centralizado) |
| Módulo 4 | Logging con Winston y persistencia en archivos |
| Módulo 5 | Documentación interactiva con Swagger/OpenAPI |
| Módulo 6 | Testing funcional con Mocha, Chai y Supertest |
| Módulo 7 | Carga de archivos con Multer (documentos y comprobantes) |

## Stack

- Node.js + Express · MongoDB + Mongoose
- Multer (carga de archivos) · Winston (logging)
- Swagger/OpenAPI (documentación) · Mocha + Chai + Supertest (testing)

---

## Instalación y ejecución local

```bash
git clone https://github.com/Franco-Monti-Venesia/shipnow-backend3-mod2.git
cd shipnow-backend3-mod2

# Instalar todas las dependencias (incluye devDependencies necesarias para testing)
npm install

cp .env.example .env
# Editar .env con tu MONGODB_URI real
npm run dev
```

El servidor corre en `http://localhost:3000`.
Swagger UI disponible en `http://localhost:3000/api/docs`.

## Variables de entorno

| Variable | Obligatoria | Descripción |
|---|---|---|
| `MONGODB_URI` | ✅ Sí | URI de MongoDB. La app no arranca sin esta variable. |
| `PORT` | No | Puerto (default: 3000) |
| `NODE_ENV` | No | Entorno (default: development) |

---

## Carga de archivos (Módulo 7)

### Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| POST | /api/users/:uid/documents | Sube un documento asociado a un usuario |
| POST | /api/orders/:oid/voucher | Sube un comprobante asociado a un pedido |

### Configuración de Multer

- **Tipos permitidos:** jpg, jpeg, png, pdf
- **Tamaño máximo:** 5 MB
- **Carpetas de destino:** `uploads/documents/`, `uploads/vouchers/`
- **Nombres de archivo:** `timestamp-nombreOriginal` (controlado, sin caracteres especiales)

### Ejemplo con curl

```bash
# Subir documento a un usuario
curl -X POST http://localhost:3000/api/users/UID/documents \
  -F "document=@/ruta/al/archivo.jpg" \
  -F "docType=dni"

# Subir comprobante a un pedido
curl -X POST http://localhost:3000/api/orders/OID/voucher \
  -F "voucher=@/ruta/al/comprobante.pdf"
```

### Tipos de documento válidos

`dni` · `licencia` · `contrato` · `otro`

---

## Testing

### Herramientas

| Herramienta | Rol |
|---|---|
| **Mocha** | Runner — organiza y ejecuta las suites |
| **Chai** | Assertions — valida estructura y valores |
| **Supertest** | Cliente HTTP — requests sin levantar puerto |

### Ejecutar los tests

```bash
npm test
```

### Variables de entorno para testing

Crear `.env.test` en la raíz:

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/shipnow_test
NODE_ENV=test
```

### Módulos cubiertos

| Módulo | Archivo | Casos cubiertos |
|---|---|---|
| Users | `test/users.test.js` | GET, POST, GET:id, DELETE + errores 400/403/404/409 |
| Orders | `test/orders.test.js` | GET, POST, GET:id, PATCH status + errores |
| Mocks | `test/mocks-logger-swagger.test.js` | Preview, seed, clear + errores de count |
| Logger | `test/mocks-logger-swagger.test.js` | GET /api/logs/test con 6 niveles |
| Swagger | `test/mocks-logger-swagger.test.js` | UI HTML y spec JSON |
| Uploads | `test/upload.test.js` | Documento usuario, comprobante pedido + errores |

---

## Swagger

```
http://localhost:3000/api/docs        ← UI interactiva
http://localhost:3000/api/docs.json   ← Spec OpenAPI en JSON
```

## Logging (Winston)

| Nivel | Uso |
|---|---|
| `debug` | Detalle interno (solo development) |
| `http` | Cada request entrante |
| `info` | Eventos normales (upload, pedido creado, etc.) |
| `warning` | Errores controlados de negocio |
| `error` | Errores inesperados — guardados en archivo |
| `fatal` | Fallas críticas de arranque |

## Formato de error (uniforme en toda la API)

```json
{
  "status":  "error",
  "code":    "FILE_TYPE_INVALID",
  "message": "El tipo de archivo no está permitido.",
  "details": { "received": "text/plain" }
}
```
