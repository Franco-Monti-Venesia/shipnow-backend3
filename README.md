# ShipNow API — Módulo 3: Manejo profesional de errores

API REST de logística con arquitectura por capas, módulo de mocking y manejo centralizado de errores.

## Stack

- Node.js + Express
- MongoDB + Mongoose
- dotenv con validación de entorno al arranque

## Instalación y ejecución local

```bash
git clone https://github.com/tu-usuario/shipnow-backend3-mod2.git
cd shipnow-backend3-mod2
npm install
cp .env.example .env
# Editar .env con tu MONGODB_URI real
npm run dev
```

> Si falta `MONGODB_URI` en el `.env`, la app lanza un error descriptivo y **no arranca**.

---

## Manejo de errores

### Arquitectura de errores

```
Service (detecta el error)
    → throw Errors.userNotFound()
        → AppError (código + mensaje + status desde el diccionario)
            → Controller captura con try/catch → next(err)
                → errorHandler middleware (construye la respuesta HTTP)
```

### Formato de respuesta de error (uniforme en toda la API)

```json
{
  "status": "error",
  "code": "USER_NOT_FOUND",
  "message": "El usuario no fue encontrado.",
  "details": null
}
```

El campo `details` puede contener información adicional cuando aplica (campo inválido, valor recibido, etc.).

### Diccionario de errores

Los errores están centralizados en `src/errors/error.dictionary.js`. Algunos ejemplos:

| Código | Status | Cuándo ocurre |
|---|---|---|
| `USER_NOT_FOUND` | 404 | Usuario inexistente por ID |
| `USER_ALREADY_EXISTS` | 409 | Email duplicado al registrar |
| `USER_ADMIN_FORBIDDEN` | 403 | Intento de crear rol admin |
| `PRODUCT_NOT_FOUND` | 404 | Producto inexistente por ID |
| `PRODUCT_INVALID_PRICE` | 400 | Precio negativo |
| `ORDER_NOT_FOUND` | 404 | Pedido inexistente por ID |
| `ORDER_ALREADY_DELIVERED` | 409 | Modificar pedido ya entregado |
| `ORDER_DRIVER_FORBIDDEN` | 403 | Repartidor intenta crear pedido |
| `DELIVERY_NOT_FOUND` | 404 | Entrega inexistente por ID |
| `DELIVERY_INVALID_DRIVER_ROLE` | 400 | Usuario asignado no es driver |
| `DELIVERY_ALREADY_COMPLETED` | 409 | Modificar entrega completada |
| `MOCK_INVALID_COUNT` | 400 | count no es un número válido |
| `MOCK_COUNT_TOO_HIGH` | 400 | count supera el límite |
| `MOCK_DB_INSERT_FAILED` | 500 | Error al insertar en MongoDB |

---

## Cómo probar el manejo de errores

### Errores en recursos

```bash
# 404 — Recurso inexistente
curl http://localhost:3000/api/users/000000000000000000000000
# → { "status": "error", "code": "USER_NOT_FOUND", "message": "El usuario no fue encontrado.", "details": null }

# 400 — ID con formato inválido (Mongoose CastError)
curl http://localhost:3000/api/products/id-invalido
# → { "status": "error", "code": "INVALID_ID", "message": "El valor 'id-invalido' no es un ID válido.", "details": { "field": "_id" } }

# 409 — Email duplicado
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Test","lastName":"User","email":"ya@existe.com","password":"123456"}'
# Segunda vez → { "status": "error", "code": "USER_ALREADY_EXISTS", ... }
```

### Errores en el módulo de mocks

```bash
# 400 — count inválido (texto)
curl "http://localhost:3000/api/mocks?count=abc"
# → { "status": "error", "code": "MOCK_INVALID_COUNT", "message": "El parámetro count debe ser un número entero positivo.", "details": { "received": "abc" } }

# 400 — count negativo
curl "http://localhost:3000/api/mocks?count=-5"
# → { "status": "error", "code": "MOCK_INVALID_COUNT", ... }

# 400 — count demasiado alto en seed
curl -X POST "http://localhost:3000/api/mocks/seed?count=999"
# → { "status": "error", "code": "MOCK_COUNT_TOO_HIGH", "message": "El parámetro count supera el límite permitido.", "details": { "max": 50 } }

# 400 — count cero
curl -X POST "http://localhost:3000/api/mocks/seed/users?count=0"
# → { "status": "error", "code": "MOCK_INVALID_COUNT", ... }
```

---

## Módulo de Mocking — /api/mocks

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/mocks?count=N | Datos simulados sin guardar en DB |
| POST | /api/mocks/seed?count=N | Dataset completo con relaciones en MongoDB |
| POST | /api/mocks/seed/users?count=N | Solo usuarios |
| POST | /api/mocks/seed/drivers?count=N | Solo repartidores |
| POST | /api/mocks/seed/products?count=N | Solo productos |
| DELETE | /api/mocks/clear | Limpia todos los datos |

## Estructura del proyecto

```
src/
├── config/env.config.js        ← valida variables de entorno
├── constants/index.js          ← USER_ROLES, ORDER_STATUS, etc.
├── errors/
│   ├── error.dictionary.js     ← diccionario centralizado de errores
│   └── app.error.js            ← clase AppError + factory Errors
├── middlewares/
│   └── error.handler.js        ← middleware global de errores
├── controllers/                ← req/res + next(err)
├── services/                   ← lógica de negocio + throw Errors.*
├── repositories/               ← acceso a MongoDB
├── models/                     ← schemas de Mongoose
├── routes/                     ← paths → controllers
├── utils/mock.generator.js     ← generación de datos
├── app.js                      ← Express + errorHandler al final
└── server.js                   ← arranque
```
