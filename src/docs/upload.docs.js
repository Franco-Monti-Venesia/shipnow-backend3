/**
 * @swagger
 * tags:
 *   - name: Uploads
 *     description: Carga de archivos, documentos y comprobantes
 *
 * /api/users/{uid}/documents:
 *   post:
 *     tags: [Uploads]
 *     summary: Subir documento de usuario
 *     description: |
 *       Carga un archivo (imagen o PDF) como documento de un usuario.
 *       El archivo se guarda en `uploads/documents/` y sus metadatos quedan asociados al usuario en MongoDB.
 *
 *       **Tipos de documento válidos:** `dni`, `licencia`, `contrato`, `otro`
 *
 *       **Formatos permitidos:** jpg, jpeg, png, pdf
 *
 *       **Tamaño máximo:** 5 MB
 *     parameters:
 *       - in: path
 *         name: uid
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del usuario al que se asocia el documento
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [document, docType]
 *             properties:
 *               document:
 *                 type: string
 *                 format: binary
 *                 description: Archivo a subir (jpg, jpeg, png, pdf — máx 5MB)
 *               docType:
 *                 type: string
 *                 enum: [dni, licencia, contrato, otro]
 *                 description: Tipo de documento
 *     responses:
 *       201:
 *         description: Documento subido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:  { type: string, example: success }
 *                 payload:
 *                   type: object
 *                   properties:
 *                     message:   { type: string, example: Documento subido correctamente }
 *                     document:
 *                       type: object
 *                       properties:
 *                         originalName:  { type: string, example: mi-dni.jpg }
 *                         generatedName: { type: string, example: 1724000000000-mi-dni.jpg }
 *                         path:          { type: string, example: uploads/documents/1724000000000-mi-dni.jpg }
 *                         mimetype:      { type: string, example: image/jpeg }
 *                         size:          { type: integer, example: 102400 }
 *                         docType:       { type: string, example: dni }
 *                     totalDocs: { type: integer, example: 1 }
 *       400:
 *         description: Archivo requerido, tipo inválido, tamaño excedido o tipo de documento inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               archivoRequerido:
 *                 value: { status: error, code: FILE_REQUIRED, message: El archivo es requerido., details: null }
 *               tipoInvalido:
 *                 value: { status: error, code: FILE_TYPE_INVALID, message: El tipo de archivo no está permitido., details: { received: text/plain } }
 *               tamañoExcedido:
 *                 value: { status: error, code: FILE_TOO_LARGE, message: El archivo supera el tamaño máximo permitido de 5 MB., details: null }
 *               docTypeInvalido:
 *                 value: { status: error, code: DOCUMENT_TYPE_INVALID, message: El tipo de documento no es válido., details: { received: pasaporte } }
 *       404:
 *         description: Usuario no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               code: USER_NOT_FOUND
 *               message: El usuario no fue encontrado.
 *               details: null
 *
 * /api/orders/{oid}/voucher:
 *   post:
 *     tags: [Uploads]
 *     summary: Subir comprobante de entrega de un pedido
 *     description: |
 *       Carga un archivo como comprobante de entrega asociado a un pedido.
 *       El archivo se guarda en `uploads/vouchers/` y sus metadatos quedan guardados en el pedido en MongoDB.
 *
 *       **Formatos permitidos:** jpg, jpeg, png, pdf
 *
 *       **Tamaño máximo:** 5 MB
 *     parameters:
 *       - in: path
 *         name: oid
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del pedido al que se asocia el comprobante
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [voucher]
 *             properties:
 *               voucher:
 *                 type: string
 *                 format: binary
 *                 description: Comprobante de entrega (jpg, jpeg, png, pdf — máx 5MB)
 *     responses:
 *       201:
 *         description: Comprobante subido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:  { type: string, example: success }
 *                 payload:
 *                   type: object
 *                   properties:
 *                     message:  { type: string, example: Comprobante subido correctamente }
 *                     orderId:  { type: string, example: 64a2f1b2c3d4e5f6a7b8c9d1 }
 *                     voucher:
 *                       type: object
 *                       properties:
 *                         originalName:  { type: string, example: comprobante.pdf }
 *                         generatedName: { type: string, example: 1724000000000-comprobante.pdf }
 *                         mimetype:      { type: string, example: application/pdf }
 *                         size:          { type: integer, example: 204800 }
 *       400:
 *         description: Archivo requerido, tipo inválido o tamaño excedido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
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
 */
export default {};
