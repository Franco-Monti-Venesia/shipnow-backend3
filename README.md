# ShipNow API — Módulo 2: Mocking y Carga de Datos

API REST de logística con arquitectura por capas (Controller → Service → Repository) y módulo de mocking para generación de datos de prueba.

## Stack

- Node.js + Express
- MongoDB + Mongoose
- dotenv con validación de entorno al arranque

## Instalación y ejecución local

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/shipnow-backend3.git
cd shipnow-backend3

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con tu MONGODB_URI real

# 4. Ejecutar en modo desarrollo
npm run dev
```

El servidor corre en `http://localhost:3000` por defecto.

> Si falta la variable `MONGODB_URI` en el `.env`, la app lanza un error descriptivo y **no arranca**.

## Variables de entorno

| Variable | Obligatoria | Descripción |
|---|---|---|
| `MONGODB_URI` | ✅ Sí | URI de MongoDB. La app no arranca sin esta variable. |
| `PORT` | No | Puerto del servidor (default: 3000) |
| `NODE_ENV` | No | Entorno (default: development) |

---

## Módulo de Mocking — /api/mocks

El módulo de mocking permite generar datos de prueba coherentes con los modelos reales de ShipNow, respetando roles, estados y prioridades definidos en las constantes del proyecto.

### Endpoints disponibles

#### GET /api/mocks?count=10
**Solo devuelve datos simulados — NO guarda nada en la base de datos.**

Genera una vista previa de datos con estructura idéntica a los modelos reales. Útil para verificar el formato antes de insertar.

```bash
curl http://localhost:3000/api/mocks?count=5
```

**Respuesta:**
```json
{
  "status": "success",
  "message": "Datos simulados generados (no guardados en DB)",
  "payload": {
    "users": [...],
    "drivers": [...],
    "products": [...],
    "orders": [...],
    "deliveries": [...]
  }
}
```

---

#### POST /api/mocks/seed?count=10
**Inserta el dataset completo en MongoDB con relaciones reales entre entidades.**

Crea usuarios, repartidores, productos, pedidos y entregas con referencias reales (ObjectId). Los pedidos quedan vinculados a clientes reales y las entregas a pedidos y repartidores reales.

```bash
curl -X POST "http://localhost:3000/api/mocks/seed?count=10"
```

**Respuesta:**
```json
{
  "status": "success",
  "message": "Dataset de prueba insertado en MongoDB con relaciones correctas",
  "payload": {
    "inserted": {
      "customers": 10,
      "drivers": 5,
      "products": 10,
      "orders": 10,
      "deliveries": 10
    }
  }
}
```

---

#### POST /api/mocks/seed/users?count=10
Inserta solo usuarios (rol aleatorio entre customer, driver, store).

```bash
curl -X POST "http://localhost:3000/api/mocks/seed/users?count=10"
```

#### POST /api/mocks/seed/drivers?count=5
Inserta solo repartidores (rol forzado a `driver`).

```bash
curl -X POST "http://localhost:3000/api/mocks/seed/drivers?count=5"
```

#### POST /api/mocks/seed/products?count=10
Inserta solo productos con stock y status coherentes.

```bash
curl -X POST "http://localhost:3000/api/mocks/seed/products?count=10"
```

#### DELETE /api/mocks/clear
Limpia todos los documentos de la base de datos. Útil para resetear entre pruebas.

```bash
curl -X DELETE http://localhost:3000/api/mocks/clear
```

**Respuesta:**
```json
{
  "status": "success",
  "message": "Base de datos limpiada correctamente",
  "payload": {
    "deleted": { "users": 10, "products": 10, "orders": 10, "deliveries": 10 }
  }
}
```

---

### Flujo recomendado para probar

```bash
# 1. Ver datos sin guardar
curl "http://localhost:3000/api/mocks?count=5"

# 2. Insertar dataset completo con relaciones
curl -X POST "http://localhost:3000/api/mocks/seed?count=10"

# 3. Verificar que los usuarios se crearon
curl http://localhost:3000/api/users

# 4. Verificar que los pedidos tienen customer y delivery reales
curl http://localhost:3000/api/orders

# 5. Limpiar todo para volver a empezar
curl -X DELETE http://localhost:3000/api/mocks/clear
```

---

## Estructura del proyecto

```
src/
├── config/
│   └── env.config.js         ← valida variables de entorno al arranque
├── constants/
│   └── index.js              ← USER_ROLES, PRODUCT_STATUS, ORDER_STATUS, etc.
├── utils/
│   └── mock.generator.js     ← funciones puras de generación de datos
├── controllers/
│   ├── mock.controller.js    ← gestiona req/res del módulo de mocks
│   └── ...
├── services/
│   ├── mock.service.js       ← lógica y validaciones del módulo de mocks
│   └── ...
├── repositories/
│   ├── mock.repository.js    ← inserts en MongoDB para el módulo de mocks
│   └── ...
├── models/                   ← schemas de Mongoose
├── routes/
│   ├── mocks.routes.js       ← router /api/mocks (solo conecta paths con controllers)
│   └── ...
├── app.js
└── server.js
```

## Arquitectura del módulo de mocking

El módulo respeta exactamente la misma separación de capas que el resto del proyecto:

- **`utils/mock.generator.js`**: funciones puras sin dependencias — generan objetos JS que respetan la estructura de los modelos. No tocan la DB.
- **`repositories/mock.repository.js`**: único responsable de hablar con MongoDB (`insertMany`, `deleteMany`). No tiene lógica de negocio.
- **`services/mock.service.js`**: orquesta la generación y carga, valida parámetros, decide qué datos generar y en qué orden.
- **`controllers/mock.controller.js`**: solo lee `req.query`, llama al servicio y construye la respuesta HTTP.
- **`routes/mocks.routes.js`**: solo conecta paths con métodos del controller.

## Consistencia de los datos generados

Los datos generados respetan los modelos reales:

- **Usuarios**: campos `firstName`, `lastName`, `email` único, `password`, `role` (siempre desde `USER_ROLES`).
- **Repartidores**: usuario con `role: USER_ROLES.DRIVER` garantizado.
- **Productos**: `stock` y `status` coherentes (`PRODUCT_STATUS.OUT_OF_STOCK` si stock === 0).
- **Pedidos**: referencia real a `customer` (ObjectId), `items` con al menos 1 ítem, `total` calculado, `status` y `priority` desde constantes.
- **Entregas**: referencia real a `order` y `driver` (ObjectId), `status` coherente con si hay repartidor asignado o no.

## Criterios de aceptación cumplidos

- ✅ Router específico bajo `/api/mocks`
- ✅ Endpoint que devuelve datos simulados sin guardar en DB (`GET /api/mocks`)
- ✅ Endpoint que inserta registros en MongoDB (`POST /api/mocks/seed`)
- ✅ Lógica de mocking separada en capas (utils → repository → service → controller → router)
- ✅ Constantes usadas para todos los roles, estados y prioridades (sin strings sueltos)
- ✅ Relaciones correctas: pedido ↔ usuario, entrega ↔ pedido ↔ repartidor
