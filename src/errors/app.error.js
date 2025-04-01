import { ERROR_DICTIONARY } from './error.dictionary.js';

/**
 * AppError — Error personalizado del dominio ShipNow.
 * Se construye a partir del diccionario de errores para garantizar
 * que todos los errores tengan código, mensaje y status HTTP consistentes.
 */
export class AppError extends Error {
  constructor(errorKey, extraDetails = null) {
    const entry = ERROR_DICTIONARY[errorKey];

    if (!entry) {
      // Si la clave no existe en el diccionario, fallback a INTERNAL_ERROR
      super(ERROR_DICTIONARY.INTERNAL_ERROR.message);
      this.code   = ERROR_DICTIONARY.INTERNAL_ERROR.code;
      this.status = ERROR_DICTIONARY.INTERNAL_ERROR.status;
    } else {
      super(entry.message);
      this.code   = entry.code;
      this.status = entry.status;
    }

    this.name         = 'AppError';
    this.extraDetails = extraDetails; // info adicional opcional (ej: campo inválido)
    Error.captureStackTrace(this, this.constructor);
  }
}

// Factory functions para los errores más usados — hacen el código más legible
export const Errors = {
  // Genéricos
  notFound:          (detail) => new AppError('NOT_FOUND', detail),
  validation:        (detail) => new AppError('VALIDATION_ERROR', detail),
  internal:          (detail) => new AppError('INTERNAL_ERROR', detail),

  // Usuarios
  userNotFound:      ()       => new AppError('USER_NOT_FOUND'),
  userAlreadyExists: ()       => new AppError('USER_ALREADY_EXISTS'),
  userMissingFields: ()       => new AppError('USER_MISSING_FIELDS'),
  userInvalidRole:   ()       => new AppError('USER_INVALID_ROLE'),
  userAdminForbidden:()       => new AppError('USER_ADMIN_FORBIDDEN'),

  // Productos
  productNotFound:   ()       => new AppError('PRODUCT_NOT_FOUND'),
  productMissingFields:()     => new AppError('PRODUCT_MISSING_FIELDS'),
  productInvalidPrice:()      => new AppError('PRODUCT_INVALID_PRICE'),
  productInvalidStock:()      => new AppError('PRODUCT_INVALID_STOCK'),

  // Pedidos
  orderNotFound:     ()       => new AppError('ORDER_NOT_FOUND'),
  orderMissingFields:()       => new AppError('ORDER_MISSING_FIELDS'),
  orderEmptyItems:   ()       => new AppError('ORDER_EMPTY_ITEMS'),
  orderMissingStatus:()       => new AppError('ORDER_MISSING_STATUS'),
  orderAlreadyDelivered:()    => new AppError('ORDER_ALREADY_DELIVERED'),
  orderDriverForbidden:()     => new AppError('ORDER_DRIVER_FORBIDDEN'),

  // Entregas
  deliveryNotFound:  ()       => new AppError('DELIVERY_NOT_FOUND'),
  deliveryMissingFields:()    => new AppError('DELIVERY_MISSING_FIELDS'),
  deliveryMissingStatus:()    => new AppError('DELIVERY_MISSING_STATUS'),
  deliveryAlreadyCompleted:() => new AppError('DELIVERY_ALREADY_COMPLETED'),
  deliveryOrderAlreadyAssigned:() => new AppError('DELIVERY_ORDER_ALREADY_ASSIGNED'),
  deliveryInvalidDriverRole:(role) => new AppError('DELIVERY_INVALID_DRIVER_ROLE', { role }),

  // Mocks
  mockInvalidCount:  (val)    => new AppError('MOCK_INVALID_COUNT', { received: val }),
  mockCountTooHigh:  (max)    => new AppError('MOCK_COUNT_TOO_HIGH', { max }),
  mockNegativeValue: (val)    => new AppError('MOCK_NEGATIVE_VALUE', { received: val }),
  mockDbInsertFailed:(detail) => new AppError('MOCK_DB_INSERT_FAILED', { detail })
};
