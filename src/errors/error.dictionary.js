// Diccionario centralizado de errores del dominio ShipNow
// Cada entrada define: code (identificador único), message (texto legible) y status (HTTP)

export const ERROR_DICTIONARY = Object.freeze({

  // ── Genéricos ─────────────────────────────────────────────────────────────
  INTERNAL_ERROR: {
    code: 'INTERNAL_ERROR',
    message: 'Error interno del servidor.',
    status: 500
  },
  VALIDATION_ERROR: {
    code: 'VALIDATION_ERROR',
    message: 'Los datos enviados no son válidos.',
    status: 400
  },
  NOT_FOUND: {
    code: 'NOT_FOUND',
    message: 'El recurso solicitado no existe.',
    status: 404
  },

  // ── Usuarios ──────────────────────────────────────────────────────────────
  USER_NOT_FOUND: {
    code: 'USER_NOT_FOUND',
    message: 'El usuario no fue encontrado.',
    status: 404
  },
  USER_ALREADY_EXISTS: {
    code: 'USER_ALREADY_EXISTS',
    message: 'Ya existe un usuario registrado con ese email.',
    status: 409
  },
  USER_MISSING_FIELDS: {
    code: 'USER_MISSING_FIELDS',
    message: 'Faltan campos obligatorios: firstName, lastName, email, password.',
    status: 400
  },
  USER_INVALID_ROLE: {
    code: 'USER_INVALID_ROLE',
    message: 'El rol especificado no es válido.',
    status: 400
  },
  USER_ADMIN_FORBIDDEN: {
    code: 'USER_ADMIN_FORBIDDEN',
    message: 'No está permitido crear usuarios con rol admin.',
    status: 403
  },

  // ── Productos ─────────────────────────────────────────────────────────────
  PRODUCT_NOT_FOUND: {
    code: 'PRODUCT_NOT_FOUND',
    message: 'El producto no fue encontrado.',
    status: 404
  },
  PRODUCT_MISSING_FIELDS: {
    code: 'PRODUCT_MISSING_FIELDS',
    message: 'Faltan campos obligatorios: name, price, stock.',
    status: 400
  },
  PRODUCT_INVALID_PRICE: {
    code: 'PRODUCT_INVALID_PRICE',
    message: 'El precio del producto no puede ser negativo.',
    status: 400
  },
  PRODUCT_INVALID_STOCK: {
    code: 'PRODUCT_INVALID_STOCK',
    message: 'El stock del producto no puede ser negativo.',
    status: 400
  },

  // ── Pedidos ───────────────────────────────────────────────────────────────
  ORDER_NOT_FOUND: {
    code: 'ORDER_NOT_FOUND',
    message: 'El pedido no fue encontrado.',
    status: 404
  },
  ORDER_MISSING_FIELDS: {
    code: 'ORDER_MISSING_FIELDS',
    message: 'Faltan campos obligatorios: customer, items, deliveryAddress.',
    status: 400
  },
  ORDER_EMPTY_ITEMS: {
    code: 'ORDER_EMPTY_ITEMS',
    message: 'El pedido debe contener al menos un ítem.',
    status: 400
  },
  ORDER_MISSING_STATUS: {
    code: 'ORDER_MISSING_STATUS',
    message: 'El estado del pedido es obligatorio.',
    status: 400
  },
  ORDER_ALREADY_DELIVERED: {
    code: 'ORDER_ALREADY_DELIVERED',
    message: 'El pedido ya fue entregado y no puede modificarse.',
    status: 409
  },
  ORDER_DRIVER_FORBIDDEN: {
    code: 'ORDER_DRIVER_FORBIDDEN',
    message: 'Los repartidores no pueden crear pedidos.',
    status: 403
  },

  // ── Entregas ──────────────────────────────────────────────────────────────
  DELIVERY_NOT_FOUND: {
    code: 'DELIVERY_NOT_FOUND',
    message: 'La entrega no fue encontrada.',
    status: 404
  },
  DELIVERY_MISSING_FIELDS: {
    code: 'DELIVERY_MISSING_FIELDS',
    message: 'Faltan campos obligatorios: order, driver.',
    status: 400
  },
  DELIVERY_MISSING_STATUS: {
    code: 'DELIVERY_MISSING_STATUS',
    message: 'El estado de la entrega es obligatorio.',
    status: 400
  },
  DELIVERY_ALREADY_COMPLETED: {
    code: 'DELIVERY_ALREADY_COMPLETED',
    message: 'La entrega ya fue completada y no puede modificarse.',
    status: 409
  },
  DELIVERY_ORDER_ALREADY_ASSIGNED: {
    code: 'DELIVERY_ORDER_ALREADY_ASSIGNED',
    message: 'El pedido ya fue asignado o procesado.',
    status: 409
  },
  DELIVERY_INVALID_DRIVER_ROLE: {
    code: 'DELIVERY_INVALID_DRIVER_ROLE',
    message: 'El usuario asignado no tiene rol de repartidor.',
    status: 400
  },

  // ── Mocks ─────────────────────────────────────────────────────────────────
  MOCK_INVALID_COUNT: {
    code: 'MOCK_INVALID_COUNT',
    message: 'El parámetro count debe ser un número entero positivo.',
    status: 400
  },
  MOCK_COUNT_TOO_HIGH: {
    code: 'MOCK_COUNT_TOO_HIGH',
    message: 'El parámetro count supera el límite permitido.',
    status: 400
  },
  MOCK_NEGATIVE_VALUE: {
    code: 'MOCK_NEGATIVE_VALUE',
    message: 'Los valores de cantidad no pueden ser negativos o cero.',
    status: 400
  },
  MOCK_DB_INSERT_FAILED: {
    code: 'MOCK_DB_INSERT_FAILED',
    message: 'Error al insertar los datos de prueba en MongoDB.',
    status: 500
  }
});
