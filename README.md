# ShipNow API — Módulo 4: Logging y Monitoreo Básico

API REST de logística con arquitectura por capas, mocking, manejo centralizado de errores y sistema de logging profesional con Winston.

## Stack

- Node.js + Express
- MongoDB + Mongoose
- Winston + winston-daily-rotate-file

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

## Sistema de Logging

### Herramienta utilizada

**Winston** — logger profesional para Node.js con soporte de niveles personalizados, múltiples transportes y rotación de archivos.

### Niveles de log

De menor a mayor severidad:

| Nivel | Uso |
|---|---|
| `debug` | Detalle interno de desarrollo (solo en entorno dev) |
| `http` | Registro de cada request entrante |
| `info` | Eventos normales: servidor iniciado, pedido creado, mock generado |
| `warning` | Situaciones inesperadas pero controladas: recurso no encontrado, datos inválidos |
| `error` | Errores inesperados del servidor — se guardan en archivo |
| `fatal` | Fallas críticas: imposibilidad de conectar a MongoDB |

### Comportamiento según entorno

| Entorno | Nivel mínimo en consola | Archivos |
|---|---|---|
| `development` | `debug` (todos los niveles) | Sí |
| `production` | `info` | Sí |

### Dónde se guardan los archivos de logs

```
logs/
├── error-YYYY-MM-DD.log      ← solo niveles error y fatal
├── combined-YYYY-MM-DD.log   ← niveles info, warning, error, fatal
├── exceptions-YYYY-MM-DD.log ← excepciones no manejadas
└── rejections-YYYY-MM-DD.log ← promesas rechazadas sin catch
```

Los archivos rotan automáticamente por día. Los de error se conservan **14 días**, los combinados **7 días**. Los archivos viejos se comprimen en `.gz`.

### Archivos ignorados por Git

Los archivos generados por la aplicación no se suben al repositorio:

```
logs/*.log
logs/*.gz
```

La carpeta `logs/` se mantiene en el repo con un `.gitkeep` para que exista al clonar.

---

## Endpoint de prueba del logger

### GET /api/logs/test

Genera logs en **todos los niveles** para verificar que el sistema funciona correctamente.

```bash
curl http://localhost:3000/api/logs/test
```

**Respuesta:**
```json
{
  "status": "success",
  "message": "Logs de prueba generados en todos los niveles",
  "niveles": ["debug", "http", "info", "warning", "error", "fatal"],
  "archivos": {
    "errores":   "logs/error-YYYY-MM-DD.log    (niveles: error, fatal)",
    "combinado": "logs/combined-YYYY-MM-DD.log (niveles: info, warning, error, fatal)"
  },
  "nota": "Revisá la consola y la carpeta /logs para ver los registros"
}
```

**Output esperado en consola:**
```
2026-08-05 10:14:21 [debug  ] 🔍 [TEST] Nivel debug   — detalle de desarrollo
2026-08-05 10:14:21 [http   ] 🌐 [TEST] Nivel http    — request/response HTTP
2026-08-05 10:14:21 [info   ] ✅ [TEST] Nivel info    — evento normal del sistema
2026-08-05 10:14:21 [warning] ⚠️  [TEST] Nivel warning — situación a revisar
2026-08-05 10:14:21 [error  ] ❌ [TEST] Nivel error   — error que se guarda en archivo
2026-08-05 10:14:21 [fatal  ] 💀 [TEST] Nivel fatal   — falla crítica del sistema
```

---

## Cómo probar el comportamiento ante errores

```bash
# warning — recurso no encontrado
curl http://localhost:3000/api/users/000000000000000000000000
# → consola muestra [warning] USER_NOT_FOUND

# warning — ID inválido (CastError de Mongoose)
curl http://localhost:3000/api/products/id-invalido
# → consola muestra [warning] CastError

# warning — count inválido en mocks
curl "http://localhost:3000/api/mocks?count=abc"
# → consola muestra [warning] Mock: parámetro count inválido

# warning — count demasiado alto
curl -X POST "http://localhost:3000/api/mocks/seed?count=999"
# → consola muestra [warning] Mock: count supera el límite

# warning — ruta inexistente
curl http://localhost:3000/api/ruta-que-no-existe
# → consola muestra [warning] Ruta no encontrada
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

---

## Manejo de errores — Formato uniforme

```json
{
  "status": "error",
  "code": "ERROR_CODE",
  "message": "Descripción legible del error",
  "details": null
}
```

---

## Estructura del proyecto

```
src/
├── config/
│   ├── env.config.js       ← valida variables de entorno
│   └── logger.js           ← configuración centralizada de Winston
├── constants/index.js      ← USER_ROLES, ORDER_STATUS, etc.
├── errors/
│   ├── error.dictionary.js ← diccionario de errores del dominio
│   └── app.error.js        ← clase AppError + factory Errors
├── middlewares/
│   └── error.handler.js    ← middleware global (usa logger)
├── controllers/
│   └── logger.controller.js ← endpoint de prueba del logger
├── routes/
│   └── logs.routes.js      ← GET /api/logs/test
├── services/               ← lógica de negocio con logging en puntos clave
├── repositories/           ← acceso a MongoDB
├── models/                 ← schemas de Mongoose
├── utils/mock.generator.js
├── app.js                  ← Express + logging de requests + errorHandler
└── server.js               ← arranque con logs de inicio y conexión
logs/
├── .gitkeep                ← mantiene la carpeta en Git
├── error-*.log             ← generado por la app (ignorado por Git)
└── combined-*.log          ← generado por la app (ignorado por Git)
```
