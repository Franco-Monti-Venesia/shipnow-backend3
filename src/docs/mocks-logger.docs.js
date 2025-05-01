/**
 * @swagger
 * /api/mocks:
 *   get:
 *     tags: [Mocks]
 *     summary: Vista previa de datos simulados (sin guardar en DB)
 *     description: Genera datos de prueba con estructura idéntica a los modelos reales de ShipNow. **No guarda nada en MongoDB.** Útil para verificar el formato antes de insertar.
 *     parameters:
 *       - in: query
 *         name: count
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Cantidad de registros a generar por entidad
 *     responses:
 *       200:
 *         description: Datos simulados generados correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Datos simulados generados (no guardados en DB)
 *                 payload:
 *                   type: object
 *                   properties:
 *                     users:      { type: array, items: { $ref: '#/components/schemas/User' } }
 *                     drivers:    { type: array, items: { $ref: '#/components/schemas/User' } }
 *                     products:   { type: array, items: { $ref: '#/components/schemas/Product' } }
 *                     orders:     { type: array, items: { $ref: '#/components/schemas/Order' } }
 *                     deliveries: { type: array, items: { $ref: '#/components/schemas/Delivery' } }
 *       400:
 *         description: Parámetro count inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               invalido:
 *                 summary: count no es un número
 *                 value:
 *                   status: error
 *                   code: MOCK_INVALID_COUNT
 *                   message: El parámetro count debe ser un número entero positivo.
 *                   details: { received: abc }
 *               muyAlto:
 *                 summary: count supera el límite
 *                 value:
 *                   status: error
 *                   code: MOCK_COUNT_TOO_HIGH
 *                   message: El parámetro count supera el límite permitido.
 *                   details: { max: 100 }
 *
 * /api/mocks/seed:
 *   post:
 *     tags: [Mocks]
 *     summary: Insertar dataset completo en MongoDB con relaciones reales
 *     description: Crea usuarios, repartidores, productos, pedidos y entregas en MongoDB. Los pedidos quedan vinculados a clientes reales y las entregas a pedidos y repartidores reales (ObjectIds).
 *     parameters:
 *       - in: query
 *         name: count
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *         description: Cantidad de registros por entidad (máximo 50)
 *     responses:
 *       201:
 *         description: Dataset insertado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:  { type: string, example: success }
 *                 message: { type: string, example: Dataset insertado en MongoDB con relaciones correctas }
 *                 payload:
 *                   type: object
 *                   properties:
 *                     inserted:
 *                       type: object
 *                       properties:
 *                         customers:  { type: integer, example: 10 }
 *                         drivers:    { type: integer, example: 5 }
 *                         products:   { type: integer, example: 10 }
 *                         orders:     { type: integer, example: 10 }
 *                         deliveries: { type: integer, example: 10 }
 *       400:
 *         description: count inválido o demasiado alto
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error al insertar en MongoDB
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               code: MOCK_DB_INSERT_FAILED
 *               message: Error al insertar los datos de prueba en MongoDB.
 *               details: { detail: mensaje del error }
 *
 * /api/mocks/seed/users:
 *   post:
 *     tags: [Mocks]
 *     summary: Insertar solo usuarios en MongoDB
 *     parameters:
 *       - in: query
 *         name: count
 *         schema: { type: integer, default: 10, minimum: 1, maximum: 100 }
 *     responses:
 *       201:
 *         description: Usuarios insertados
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               status: success
 *               message: Usuarios insertados
 *               payload: { inserted: { users: 10 } }
 *       400:
 *         description: count inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /api/mocks/seed/drivers:
 *   post:
 *     tags: [Mocks]
 *     summary: Insertar solo repartidores en MongoDB
 *     description: Inserta usuarios con `role = driver` garantizado.
 *     parameters:
 *       - in: query
 *         name: count
 *         schema: { type: integer, default: 5, minimum: 1, maximum: 100 }
 *     responses:
 *       201:
 *         description: Repartidores insertados
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: count inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /api/mocks/seed/products:
 *   post:
 *     tags: [Mocks]
 *     summary: Insertar solo productos en MongoDB
 *     parameters:
 *       - in: query
 *         name: count
 *         schema: { type: integer, default: 10, minimum: 1, maximum: 100 }
 *     responses:
 *       201:
 *         description: Productos insertados
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: count inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /api/mocks/clear:
 *   delete:
 *     tags: [Mocks]
 *     summary: Limpiar todos los datos de la base de datos
 *     description: Elimina todos los documentos de las colecciones users, products, orders y deliveries. Útil para resetear entre pruebas.
 *     responses:
 *       200:
 *         description: Base de datos limpiada correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               status: success
 *               message: Base de datos limpiada correctamente
 *               payload:
 *                 deleted: { users: 10, products: 10, orders: 10, deliveries: 10 }
 *
 * /api/logs/test:
 *   get:
 *     tags: [Logger]
 *     summary: Endpoint de prueba del sistema de logging
 *     description: |
 *       **Herramienta interna de validación — no representa funcionalidad de negocio.**
 *
 *       Genera logs en todos los niveles definidos (debug, http, info, warning, error, fatal) para verificar que el sistema de Winston funciona correctamente.
 *
 *       Útil para comprobar:
 *       - Que los logs aparecen en consola con el formato correcto (timestamp + nivel + mensaje)
 *       - Que los niveles `error` y `fatal` se guardan en `logs/error-FECHA.log`
 *       - Que los niveles `info` y superiores se guardan en `logs/combined-FECHA.log`
 *     responses:
 *       200:
 *         description: Logs generados en todos los niveles
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:  { type: string, example: success }
 *                 message: { type: string, example: Logs de prueba generados en todos los niveles }
 *                 niveles:
 *                   type: array
 *                   items: { type: string }
 *                   example: [debug, http, info, warning, error, fatal]
 *                 archivos:
 *                   type: object
 *                   properties:
 *                     errores:   { type: string, example: logs/error-YYYY-MM-DD.log (niveles error, fatal) }
 *                     combinado: { type: string, example: logs/combined-YYYY-MM-DD.log (niveles info, warning, error, fatal) }
 *                 nota:
 *                   type: string
 *                   example: Revisá la consola y la carpeta /logs para ver los registros
 */
export default {};
