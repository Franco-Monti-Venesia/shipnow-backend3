# ══════════════════════════════════════════════════════════════
# ShipNow API — Dockerfile
# Imagen multi-stage: builder instala deps, runner es la imagen final.
# ══════════════════════════════════════════════════════════════

# ── Stage 1: builder ──────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Copiar manifests primero para aprovechar la caché de Docker.
# Si no cambian package.json ni package-lock.json, npm ci no se re-ejecuta.
COPY package.json package-lock.json ./

RUN npm ci --omit=dev

# ── Stage 2: runner ───────────────────────────────────────────
FROM node:20-alpine AS runner

# Metadatos de la imagen
LABEL maintainer="Franco Monti Venesia"
LABEL description="ShipNow API — Backend III CoderHouse"
LABEL version="8.0.0"

# Usuario no-root para seguridad
RUN addgroup -S shipnow && adduser -S shipnow -G shipnow

WORKDIR /app

# Copiar dependencias ya instaladas desde el builder
COPY --from=builder /app/node_modules ./node_modules

# Copiar el código fuente (el .dockerignore excluye lo innecesario)
COPY . .

# Crear directorios para logs y uploads con permisos correctos
RUN mkdir -p logs uploads && chown -R shipnow:shipnow /app

USER shipnow

EXPOSE 3000

# Variables de entorno con defaults seguros para producción
ENV NODE_ENV=production
ENV LOG_LEVEL=info

# Health check nativo de Docker
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/api/health || exit 1

CMD ["node", "src/server.js"]
