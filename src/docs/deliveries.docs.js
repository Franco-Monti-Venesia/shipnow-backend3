/**
 * @swagger
 * /api/deliveries:
 *   get:
 *     tags: [Deliveries]
 *     summary: Listar todas las entregas
 *     responses:
 *       200:
 *         description: Lista de entregas obtenida correctamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessListResponse'
 *                 - type: object
 *                   properties:
 *                     payload:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Delivery'
 *
 *   post:
 *     tags: [Deliveries]
 *     summary: Crear una entrega
 *     description: Asigna un repartidor a un pedido. El pedido debe tener estado `created` y el usuario asignado debe tener rol `driver`.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateDeliveryBody'
 *     responses:
 *       201:
 *         description: Entrega creada correctamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     payload:
 *                       $ref: '#/components/schemas/Delivery'
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               camposFaltantes:
 *                 value:
 *                   status: error
 *                   code: DELIVERY_MISSING_FIELDS
 *                   message: Faltan campos obligatorios order, driver.
 *                   details: null
 *               rolInvalido:
 *                 value:
 *                   status: error
 *                   code: DELIVERY_INVALID_DRIVER_ROLE
 *                   message: El usuario asignado no tiene rol de repartidor.
 *                   details: { role: customer }
 *       404:
 *         description: Pedido o repartidor no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: El pedido ya fue asignado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               code: DELIVERY_ORDER_ALREADY_ASSIGNED
 *               message: El pedido ya fue asignado o procesado.
 *               details: null
 *
 * /api/deliveries/{did}:
 *   get:
 *     tags: [Deliveries]
 *     summary: Obtener entrega por ID
 *     parameters:
 *       - in: path
 *         name: did
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Entrega encontrada
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     payload:
 *                       $ref: '#/components/schemas/Delivery'
 *       404:
 *         description: Entrega no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               code: DELIVERY_NOT_FOUND
 *               message: La entrega no fue encontrada.
 *               details: null
 *
 *   delete:
 *     tags: [Deliveries]
 *     summary: Eliminar entrega por ID
 *     parameters:
 *       - in: path
 *         name: did
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Entrega eliminada
 *       404:
 *         description: Entrega no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /api/deliveries/{did}/status:
 *   patch:
 *     tags: [Deliveries]
 *     summary: Actualizar estado de la entrega
 *     description: Actualiza el estado. Si se pasa `delivered`, también actualiza el pedido asociado.
 *     parameters:
 *       - in: path
 *         name: did
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateStatusBody'
 *           example:
 *             status: delivered
 *     responses:
 *       200:
 *         description: Estado actualizado
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     payload:
 *                       $ref: '#/components/schemas/Delivery'
 *       400:
 *         description: Estado no enviado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: La entrega ya fue completada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               code: DELIVERY_ALREADY_COMPLETED
 *               message: La entrega ya fue completada y no puede modificarse.
 *               details: null
 */
export default {};
