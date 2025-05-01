/**
 * @swagger
 * /api/orders:
 *   get:
 *     tags: [Orders]
 *     summary: Listar todos los pedidos
 *     responses:
 *       200:
 *         description: Lista de pedidos obtenida correctamente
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
 *                         $ref: '#/components/schemas/Order'
 *
 *   post:
 *     tags: [Orders]
 *     summary: Crear un nuevo pedido
 *     description: Crea un pedido asociado a un usuario cliente. Los repartidores no pueden crear pedidos.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrderBody'
 *     responses:
 *       201:
 *         description: Pedido creado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 payload:
 *                   type: object
 *                   properties:
 *                     order:
 *                       $ref: '#/components/schemas/Order'
 *                     shippingCost:
 *                       type: number
 *                       example: 60
 *                     message:
 *                       type: string
 *                       example: Pedido creado correctamente
 *       400:
 *         description: Datos inválidos o faltantes
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               camposFaltantes:
 *                 summary: Campos obligatorios ausentes
 *                 value:
 *                   status: error
 *                   code: ORDER_MISSING_FIELDS
 *                   message: Faltan campos obligatorios customer, items, deliveryAddress.
 *                   details: null
 *               sinItems:
 *                 summary: Items vacíos
 *                 value:
 *                   status: error
 *                   code: ORDER_EMPTY_ITEMS
 *                   message: El pedido debe contener al menos un ítem.
 *                   details: null
 *       403:
 *         description: Un repartidor intentó crear un pedido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               code: ORDER_DRIVER_FORBIDDEN
 *               message: Los repartidores no pueden crear pedidos.
 *               details: null
 *       404:
 *         description: Cliente no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /api/orders/{oid}:
 *   get:
 *     tags: [Orders]
 *     summary: Obtener pedido por ID
 *     parameters:
 *       - in: path
 *         name: oid
 *         required: true
 *         schema:
 *           type: string
 *         example: 64a2f1b2c3d4e5f6a7b8c9d1
 *     responses:
 *       200:
 *         description: Pedido encontrado
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     payload:
 *                       $ref: '#/components/schemas/Order'
 *       404:
 *         description: Pedido no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               code: ORDER_NOT_FOUND
 *               message: El pedido no fue encontrado.
 *               details: null
 *
 *   delete:
 *     tags: [Orders]
 *     summary: Eliminar pedido por ID
 *     parameters:
 *       - in: path
 *         name: oid
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Pedido eliminado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Pedido no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /api/orders/{oid}/status:
 *   patch:
 *     tags: [Orders]
 *     summary: Actualizar estado del pedido
 *     description: Actualiza el estado de un pedido. No se puede modificar un pedido ya entregado.
 *     parameters:
 *       - in: path
 *         name: oid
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
 *             status: in_transit
 *     responses:
 *       200:
 *         description: Estado actualizado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     payload:
 *                       $ref: '#/components/schemas/Order'
 *       400:
 *         description: Estado no enviado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               code: ORDER_MISSING_STATUS
 *               message: El estado del pedido es obligatorio.
 *               details: null
 *       404:
 *         description: Pedido no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: El pedido ya fue entregado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               code: ORDER_ALREADY_DELIVERED
 *               message: El pedido ya fue entregado y no puede modificarse.
 *               details: null
 */
export default {};
