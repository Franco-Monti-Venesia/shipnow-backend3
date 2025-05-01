# ShipNow API — Módulo 5: Documentación con Swagger

API REST de logística con arquitectura por capas, mocking, manejo centralizado de errores, logging profesional y documentación interactiva con Swagger/OpenAPI.

## Instalación y ejecución local

```bash
git clone https://github.com/Franco-Monti-Venesia/shipnow-backend3-mod2.git
cd shipnow-backend3-mod2
npm install
cp .env.example .env
# Editar .env con tu MONGODB_URI
npm run dev
```

## Acceso a la documentación Swagger

Una vez levantado el servidor:

```
http://localhost:3000/api/docs
```

También podés obtener el spec en formato JSON:

```
http://localhost:3000/api/docs.json
```

## Módulos documentados en Swagger

| Tag | Endpoints |
|---|---|
| **Users** | GET /api/users, POST /api/users, GET /api/users/:uid, DELETE /api/users/:uid |
| **Orders** | GET /api/orders, POST /api/orders, GET /api/orders/:oid, PATCH /api/orders/:oid/status, DELETE /api/orders/:oid |
| **Deliveries** | GET /api/deliveries, POST /api/deliveries, GET /api/deliveries/:did, PATCH /api/deliveries/:did/status, DELETE /api/deliveries/:did |
| **Products** | GET /api/products, POST /api/products, GET /api/products/:pid, PUT /api/products/:pid, DELETE /api/products/:pid |
| **Mocks** | GET /api/mocks, POST /api/mocks/seed, POST /api/mocks/seed/users, POST /api/mocks/seed/drivers, POST /api/mocks/seed/products, DELETE /api/mocks/clear |
| **Logger** | GET /api/logs/test |

## Formato de respuesta de error

Todos los errores responden con esta estructura uniforme:

```json
{
  "status": "error",
  "code": "USER_NOT_FOUND",
  "message": "El usuario no fue encontrado.",
  "details": null
}
```

## Sistema de Logging (Winston)

| Nivel | Uso |
|---|---|
| `debug` | Detalle interno (solo en development) |
| `http` | Cada request entrante |
| `info` | Eventos normales del sistema |
| `warning` | Errores controlados de negocio |
| `error` | Errores inesperados (se guardan en archivo) |
| `fatal` | Fallas críticas de arranque |

Archivos generados en `logs/` (ignorados por Git):
- `error-YYYY-MM-DD.log` — niveles error y fatal
- `combined-YYYY-MM-DD.log` — niveles info y superiores

## Endpoint de prueba del logger

```bash
curl http://localhost:3000/api/logs/test
```

## Cómo probar errores

```bash
# 404 — Usuario no encontrado
curl http://localhost:3000/api/users/000000000000000000000000

# 400 — ID inválido
curl http://localhost:3000/api/products/id-invalido

# 400 — count inválido en mocks
curl "http://localhost:3000/api/mocks?count=abc"

# 400 — count demasiado alto
curl -X POST "http://localhost:3000/api/mocks/seed?count=999"
```
