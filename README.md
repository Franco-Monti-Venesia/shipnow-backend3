# ShipNow API — Arquitectura por Capas

API REST de logística refactorizada a arquitectura profesional por capas (Controller → Service → Repository).

## Stack

- Node.js + Express
- MongoDB + Mongoose
- dotenv para configuración de entorno validada

## Estructura del proyecto

```
src/
├── config/
│   └── env.config.js         ← carga y valida variables de entorno
├── constants/
│   └── index.js              ← objetos congelados de roles y estados
├── controllers/              ← gestión de req/res, sin lógica de negocio
├── services/                 ← lógica de negocio y reglas del dominio
├── repositories/             ← único acceso a Mongoose/MongoDB
├── models/                   ← schemas de Mongoose
├── routes/                   ← solo conectan paths con controllers
├── app.js                    ← configuración de Express
└── server.js                 ← arranque: conexión a DB y listen
```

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

## Variables de entorno

| Variable | Obligatoria | Descripción |
|---|---|---|
| `MONGODB_URI` | ✅ Sí | URI de MongoDB. La app **no arranca** sin esta variable. |
| `PORT` | No | Puerto del servidor (default: 3000) |
| `NODE_ENV` | No | Entorno (default: development) |

## Decisiones: Service vs Repository

**Repository** solo habla con MongoDB. Busca, guarda y elimina. No toma decisiones de negocio.

**Service** contiene todas las reglas del dominio:

- *ProductService*: calcula `status` automáticamente según `stock` (si stock === 0 → `out_of_stock`). El Repository no sabe qué significa eso.
- *OrderService*: valida que el usuario no sea driver, calcula total y costo de envío. Decisiones de negocio puras.
- *DeliveryService*: coordina dos repositorios (Order + Delivery) para mantener consistencia. La orquestación multi-entidad le corresponde al Service.

Esta separación hace que cada capa sea testeable de forma independiente con mocks sin necesitar una base de datos real.

## Criterios de aceptación cumplidos

- Carpetas `controllers/`, `services/`, `repositories/`, `models/`, `config/` presentes.
- Flujo: Controller → Service → Repository. El Controller nunca importa Mongoose.
- `.env` no está en el repo. Existe `.env.example` con todas las claves.
- Si falta `MONGODB_URI`, la app lanza un error descriptivo y no arranca.
- Roles (`ADMIN`, `CUSTOMER`, `DRIVER`, `STORE`) y estados (`AVAILABLE`, `OUT_OF_STOCK`, etc.) definidos con `Object.freeze` en `src/constants/index.js`.
- Routers mínimos: solo conectan path con método del Controller.
