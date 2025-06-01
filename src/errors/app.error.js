import { ERROR_DICTIONARY } from './error.dictionary.js';

export class AppError extends Error {
  constructor(errorKey, extraDetails = null) {
    const entry = ERROR_DICTIONARY[errorKey] || ERROR_DICTIONARY.INTERNAL_ERROR;
    super(entry.message);
    this.code         = entry.code;
    this.status       = entry.status;
    this.name         = 'AppError';
    this.extraDetails = extraDetails;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const Errors = {
  notFound:                    (d) => new AppError('NOT_FOUND', d),
  validation:                  (d) => new AppError('VALIDATION_ERROR', d),
  internal:                    (d) => new AppError('INTERNAL_ERROR', d),
  userNotFound:                ()  => new AppError('USER_NOT_FOUND'),
  userAlreadyExists:           ()  => new AppError('USER_ALREADY_EXISTS'),
  userMissingFields:           ()  => new AppError('USER_MISSING_FIELDS'),
  userInvalidRole:             ()  => new AppError('USER_INVALID_ROLE'),
  userAdminForbidden:          ()  => new AppError('USER_ADMIN_FORBIDDEN'),
  productNotFound:             ()  => new AppError('PRODUCT_NOT_FOUND'),
  productMissingFields:        ()  => new AppError('PRODUCT_MISSING_FIELDS'),
  productInvalidPrice:         ()  => new AppError('PRODUCT_INVALID_PRICE'),
  productInvalidStock:         ()  => new AppError('PRODUCT_INVALID_STOCK'),
  orderNotFound:               ()  => new AppError('ORDER_NOT_FOUND'),
  orderMissingFields:          ()  => new AppError('ORDER_MISSING_FIELDS'),
  orderEmptyItems:             ()  => new AppError('ORDER_EMPTY_ITEMS'),
  orderMissingStatus:          ()  => new AppError('ORDER_MISSING_STATUS'),
  orderAlreadyDelivered:       ()  => new AppError('ORDER_ALREADY_DELIVERED'),
  orderDriverForbidden:        ()  => new AppError('ORDER_DRIVER_FORBIDDEN'),
  deliveryNotFound:            ()  => new AppError('DELIVERY_NOT_FOUND'),
  deliveryMissingFields:       ()  => new AppError('DELIVERY_MISSING_FIELDS'),
  deliveryMissingStatus:       ()  => new AppError('DELIVERY_MISSING_STATUS'),
  deliveryAlreadyCompleted:    ()  => new AppError('DELIVERY_ALREADY_COMPLETED'),
  deliveryOrderAlreadyAssigned:()  => new AppError('DELIVERY_ORDER_ALREADY_ASSIGNED'),
  deliveryInvalidDriverRole:   (r) => new AppError('DELIVERY_INVALID_DRIVER_ROLE', { role: r }),
  mockInvalidCount:            (v) => new AppError('MOCK_INVALID_COUNT', { received: v }),
  mockCountTooHigh:            (m) => new AppError('MOCK_COUNT_TOO_HIGH', { max: m }),
  mockNegativeValue:           (v) => new AppError('MOCK_NEGATIVE_VALUE', { received: v }),
  mockDbInsertFailed:          (d) => new AppError('MOCK_DB_INSERT_FAILED', { detail: d }),
  // Upload
  fileRequired:                ()  => new AppError('FILE_REQUIRED'),
  fileTypeInvalid:             (t) => new AppError('FILE_TYPE_INVALID', { received: t }),
  fileTooLarge:                ()  => new AppError('FILE_TOO_LARGE'),
  fileFieldInvalid:            ()  => new AppError('FILE_FIELD_INVALID'),
  fileSaveError:               (d) => new AppError('FILE_SAVE_ERROR', { detail: d }),
  documentTypeInvalid:         (t) => new AppError('DOCUMENT_TYPE_INVALID', { received: t }),
};
