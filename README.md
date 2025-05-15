# ShipNow API

API REST de logística desarrollada progresivamente a lo largo del curso Backend III de CoderHouse.

## Contenido del proyecto

| Módulo | Tema |
|---|---|
| Módulo 1 | Arquitectura por capas: Controller → Service → Repository |
| Módulo 2 | Mocking y carga de datos de prueba |
| Módulo 3 | Manejo profesional de errores (AppError + diccionario centralizado) |
| Módulo 4 | Logging con Winston y persistencia en archivos |
| Módulo 5 | Documentación interactiva con Swagger/OpenAPI |
| Módulo 6 | Testing funcional con Mocha, Chai y Supertest |

## Stack

- Node.js + Express
- MongoDB + Mongoose
- Winston (logging)
- Swagger/OpenAPI (documentación)
- Mocha + Chai + Supertest (testing)

## Instalación y ejecución local

```bash
git clone https://github.com/Franco-Monti-Venesia/shipnow-backend3-mod2.git
cd shipnow-backend3-mod2

# o si usás el nombre del repo actualizado:
# git clone https://github.com/Franco-Monti-Venesia/shipnow-api.git
# cd shipnow-api
npm install
cp .env.example .env
# Editar .env con tu MONGODB_URI
npm run dev
```

El servidor corre en `http://localhost:3000`.
Swagger UI disponible en `http://localhost:3000/api/docs`.

---

## Testing

### Herramientas utilizadas

| Herramienta | Rol |
|---|---|
| **Mocha** | Runner — organiza y ejecuta las suites de tests |
| **Chai** | Librería de assertions — valida estructura y valores de las respuestas |
| **Supertest** | Cliente HTTP — realiza requests a la app Express sin levantar un puerto real |

### Cómo ejecutar los tests

```bash
# Ejecutar toda la suite
npm test
```

### Variables de entorno para testing

Crear un archivo `.env.test` en la raíz del proyecto:

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/shipnow_test
NODE_ENV=test
```

> Los tests usan una base de datos **separada** (`shipnow_test`) para no interferir con los datos de desarrollo. El archivo `.env.test` está en el `.gitignore` y no se sube al repositorio.

### Base de datos de testing

Se requiere MongoDB corriendo localmente (o URI de Atlas en `.env.test`). La suite limpia automáticamente las colecciones antes de cada grupo de tests con `beforeEach`, garantizando que cada test sea **independiente y repetible**.

### Módulos cubiertos

| Módulo | Archivo de tests | Casos cubiertos |
|---|---|---|
| **Users** | `test/users.test.js` | GET lista, POST crear, GET por ID, DELETE, errores 400/403/404/409 |
| **Orders** | `test/orders.test.js` | GET lista, POST crear, GET por ID, PATCH status, errores 400/403/404/409 |
| **Mocks** | `test/mocks-logger-swagger.test.js` | Preview sin DB, seed completo, seed usuarios, clear, errores de count |
| **Logger** | `test/mocks-logger-swagger.test.js` | GET /api/logs/test con los 6 niveles |
| **Swagger** | `test/mocks-logger-swagger.test.js` | UI HTML, spec JSON con tags y schemas |
| **404** | `test/mocks-logger-swagger.test.js` | Ruta inexistente con formato de error estándar |

### Estrategia de testing

- **Datos controlados**: cada test crea los datos que necesita dentro del propio test (no depende de datos precargados).
- **Limpieza automática**: `beforeEach` limpia todas las colecciones antes de cada test.
- **Aislamiento**: los tests no dependen del orden de ejecución ni del estado previo de la DB.
- **Validación completa**: cada test verifica status HTTP + estructura del body + propiedades importantes (no solo "que responde").
- **Coherencia con Swagger**: todos los comportamientos documentados en Swagger tienen su test correspondiente (404, 409, 400, etc.).

### Ejemplo de output esperado

```
👤 Users — /api/users
  GET /api/users
    ✓ debe devolver status 200 y un array vacío cuando no hay usuarios
    ✓ debe devolver los usuarios existentes
  POST /api/users
    ✓ debe crear un usuario válido y devolver 201
    ✓ debe devolver 400 si faltan campos obligatorios
    ✓ debe devolver 409 si el email ya existe
    ✓ debe devolver 403 si se intenta crear usuario con rol admin
  ...

📦 Orders — /api/orders
  POST /api/orders
    ✓ debe crear un pedido válido y devolver 201
    ✓ debe devolver 403 si el customer es un repartidor
    ✓ debe devolver 409 si el pedido ya fue entregado
  ...

🧪 Mocks — /api/mocks
  GET /api/mocks
    ✓ debe devolver 400 si count es un texto inválido
    ✓ los datos simulados no deben guardarse en DB
  ...

26 passing
```

---

## Acceso a Swagger

```
http://localhost:3000/api/docs        ← UI interactiva
http://localhost:3000/api/docs.json   ← Spec OpenAPI en JSON
```

## Formato de respuesta de error

```json
{
  "status": "error",
  "code":   "USER_NOT_FOUND",
  "message":"El usuario no fue encontrado.",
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

Archivos en `logs/` (ignorados por Git):
- `error-YYYY-MM-DD.log`
- `combined-YYYY-MM-DD.log`
