import swaggerJSDoc from 'swagger-jsdoc';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ShipNow API',
      version: '9.0.0',
      description: `
## ShipNow — API REST de logística

API desarrollada con Node.js y Express que gestiona usuarios, pedidos, entregas y productos de una plataforma de envíos.

### Características
- Arquitectura por capas: Controller → Service → Repository
- Manejo centralizado de errores con diccionario y AppError
- Sistema de mocking para datos de prueba
- Logging profesional con Winston (DailyRotateFile)
- Paginación y filtros en endpoints de listas
- Carga de archivos con Multer (documentos de usuarios, comprobantes de pedidos)
- Health check disponible en \`/api/health\`
- Dockerización con multi-stage build y docker-compose

### Entorno local
Servidor corriendo en \`http://localhost:3000\`

### Endpoints internos
Los endpoints \`/api/mocks\` y \`/api/logs\` solo están disponibles en entornos **development** y **test**.
En producción quedan deshabilitados automáticamente.
      `.trim(),
      contact: {
        name:  'Franco Monti Venesia',
        email: 'francovenesia05@gmail.com'
      }
    },
    servers: [
      { url: 'http://localhost:3000', description: 'Servidor local de desarrollo' },
      { url: 'http://localhost:3000', description: 'Docker Compose (mismo puerto)' }
    ],
    tags: [
      { name: 'Health',    description: 'Estado y disponibilidad de la API' },
      { name: 'Users',     description: 'Gestión de usuarios y repartidores' },
      { name: 'Orders',    description: 'Gestión de pedidos' },
      { name: 'Deliveries',description: 'Gestión de entregas' },
      { name: 'Products',  description: 'Gestión de productos' },
      { name: 'Uploads',   description: 'Carga de documentos y comprobantes' },
      { name: 'Mocks',     description: 'Generación y carga de datos de prueba (solo dev/test)' },
      { name: 'Logger',    description: 'Herramienta interna de validación del sistema de logs (solo dev/test)' }
    ],
    components: {
      schemas: {

        // ── Entidades principales ────────────────────────────────────────
        User: {
          type: 'object',
          properties: {
            _id:        { type: 'string', example: '64a2f1b2c3d4e5f6a7b8c9d0' },
            firstName:  { type: 'string', example: 'Franco' },
            lastName:   { type: 'string', example: 'Monti' },
            email:      { type: 'string', format: 'email', example: 'franco@shipnow.com' },
            role:       { type: 'string', enum: ['admin','customer','driver','store'], example: 'customer' },
            documents:  { type: 'array', items: { type: 'object' }, example: [] },
            createdAt:  { type: 'string', format: 'date-time' },
            updatedAt:  { type: 'string', format: 'date-time' }
          }
        },

        CreateUserBody: {
          type: 'object',
          required: ['firstName','lastName','email','password'],
          properties: {
            firstName: { type: 'string', example: 'Franco' },
            lastName:  { type: 'string', example: 'Monti' },
            email:     { type: 'string', format: 'email', example: 'franco@shipnow.com' },
            password:  { type: 'string', minLength: 6, example: 'MiPassword123' },
            role:      { type: 'string', enum: ['customer','driver','store'], example: 'customer', description: 'No se puede crear usuario con rol admin' }
          }
        },

        OrderItem: {
          type: 'object',
          required: ['name','quantity','price'],
          properties: {
            name:     { type: 'string', example: 'Notebook' },
            quantity: { type: 'integer', minimum: 1, example: 2 },
            price:    { type: 'number', minimum: 0, example: 599.99 }
          }
        },

        Order: {
          type: 'object',
          properties: {
            _id:             { type: 'string', example: '64a2f1b2c3d4e5f6a7b8c9d1' },
            customer:        { type: 'string', example: '64a2f1b2c3d4e5f6a7b8c9d0', description: 'ID del usuario cliente' },
            items:           { type: 'array', items: { '$ref': '#/components/schemas/OrderItem' } },
            deliveryAddress: { type: 'string', example: 'Av. Corrientes 1234, Buenos Aires' },
            total:           { type: 'number', example: 1199.98 },
            status:          { type: 'string', enum: ['created','assigned','picked_up','in_transit','delivered','cancelled'], example: 'created' },
            priority:        { type: 'string', enum: ['low','normal','high'], example: 'normal' },
            delivery:        { type: 'string', nullable: true, example: null, description: 'ID de la entrega asignada' },
            createdAt:       { type: 'string', format: 'date-time' }
          }
        },

        CreateOrderBody: {
          type: 'object',
          required: ['customer','items','deliveryAddress'],
          properties: {
            customer:        { type: 'string', example: '64a2f1b2c3d4e5f6a7b8c9d0' },
            items:           { type: 'array', items: { '$ref': '#/components/schemas/OrderItem' }, minItems: 1 },
            deliveryAddress: { type: 'string', example: 'Av. Corrientes 1234, Buenos Aires' },
            priority:        { type: 'string', enum: ['low','normal','high'], example: 'normal' }
          }
        },

        Delivery: {
          type: 'object',
          properties: {
            _id:         { type: 'string', example: '64a2f1b2c3d4e5f6a7b8c9d2' },
            order:       { type: 'string', example: '64a2f1b2c3d4e5f6a7b8c9d1' },
            driver:      { type: 'string', nullable: true, example: '64a2f1b2c3d4e5f6a7b8c9d3' },
            status:      { type: 'string', enum: ['pending','assigned','in_transit','delivered'], example: 'assigned' },
            priority:    { type: 'string', enum: ['low','normal','high'], example: 'normal' },
            assignedAt:  { type: 'string', format: 'date-time', nullable: true },
            deliveredAt: { type: 'string', format: 'date-time', nullable: true }
          }
        },

        CreateDeliveryBody: {
          type: 'object',
          required: ['order','driver'],
          properties: {
            order:    { type: 'string', example: '64a2f1b2c3d4e5f6a7b8c9d1', description: 'ID del pedido' },
            driver:   { type: 'string', example: '64a2f1b2c3d4e5f6a7b8c9d3', description: 'ID del usuario con role "driver"' },
            priority: { type: 'string', enum: ['low','normal','high'], example: 'normal' }
          }
        },

        Product: {
          type: 'object',
          properties: {
            _id:         { type: 'string', example: '64a2f1b2c3d4e5f6a7b8c9d4' },
            name:        { type: 'string', example: 'Notebook' },
            description: { type: 'string', example: 'Laptop de alta performance' },
            price:       { type: 'number', example: 1299.99 },
            stock:       { type: 'integer', example: 15 },
            category:    { type: 'string', example: 'Tecnología' },
            status:      { type: 'string', enum: ['available','out_of_stock'], example: 'available' }
          }
        },

        HealthResponse: {
          type: 'object',
          properties: {
            status:    { type: 'string', enum: ['ok','degraded'], example: 'ok' },
            env:       { type: 'string', enum: ['development','test','production'], example: 'development' },
            uptime:    { type: 'string', example: '42s' },
            timestamp: { type: 'string', format: 'date-time', example: '2025-01-15T10:30:00.000Z' },
            services:  {
              type: 'object',
              properties: {
                database: { type: 'string', enum: ['connected','disconnected','connecting','disconnecting','unknown'], example: 'connected' }
              }
            }
          }
        },

        // ── Respuestas comunes ────────────────────────────────────────────
        SuccessResponse: {
          type: 'object',
          properties: {
            status:  { type: 'string', example: 'success' },
            payload: { type: 'object', description: 'Datos de la respuesta' }
          }
        },

        SuccessListResponse: {
          type: 'object',
          properties: {
            status:     { type: 'string', example: 'success' },
            docs:       { type: 'array', items: { type: 'object' } },
            total:      { type: 'integer', example: 87 },
            page:       { type: 'integer', example: 1 },
            limit:      { type: 'integer', example: 20 },
            totalPages: { type: 'integer', example: 5 },
            hasNextPage:{ type: 'boolean', example: true },
            hasPrevPage:{ type: 'boolean', example: false }
          }
        },

        ErrorResponse: {
          type: 'object',
          properties: {
            status:  { type: 'string', example: 'error' },
            code:    { type: 'string', example: 'USER_NOT_FOUND', description: 'Código único del error definido en el diccionario' },
            message: { type: 'string', example: 'El usuario no fue encontrado.' },
            details: { nullable: true, description: 'Información adicional del error (opcional)' }
          }
        },

        UpdateStatusBody: {
          type: 'object',
          required: ['status'],
          properties: {
            status: { type: 'string', example: 'in_transit' }
          }
        }
      }
    }
  },
  apis: [
    path.join(__dirname, '../routes/*.js'),
    path.join(__dirname, '../docs/*.js')
  ]
};

export const swaggerSpec = swaggerJSDoc(options);
