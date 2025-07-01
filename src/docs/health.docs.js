/**
 * @swagger
 * tags:
 *   name: Health
 *   description: Estado y disponibilidad de la API
 */

/**
 * @swagger
 * /api/health:
 *   get:
 *     tags: [Health]
 *     summary: Health check de la API
 *     description: |
 *       Verifica que la API esté activa y que la conexión a la base de datos esté establecida.
 *       Disponible en todos los entornos (development, test, production).
 *       No expone información sensible (URIs, secrets, paths internos).
 *     responses:
 *       200:
 *         description: API funcionando correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [ok, degraded]
 *                   example: ok
 *                 env:
 *                   type: string
 *                   enum: [development, test, production]
 *                   example: development
 *                 uptime:
 *                   type: string
 *                   example: 42s
 *                   description: Tiempo de vida del proceso en segundos
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: '2025-01-15T10:30:00.000Z'
 *                 services:
 *                   type: object
 *                   properties:
 *                     database:
 *                       type: string
 *                       enum: [connected, disconnected, connecting, disconnecting, unknown]
 *                       example: connected
 *             example:
 *               status: ok
 *               env: development
 *               uptime: 42s
 *               timestamp: '2025-01-15T10:30:00.000Z'
 *               services:
 *                 database: connected
 *       503:
 *         description: API degradada — base de datos no disponible
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: degraded
 *                 env:
 *                   type: string
 *                   example: production
 *                 uptime:
 *                   type: string
 *                   example: 5s
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 services:
 *                   type: object
 *                   properties:
 *                     database:
 *                       type: string
 *                       example: disconnected
 */
