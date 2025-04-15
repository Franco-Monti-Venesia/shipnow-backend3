import config from './config/env.config.js';
import mongoose from 'mongoose';
import app from './app.js';
import logger from './config/logger.js';

mongoose.connect(config.mongodbUri)
  .then(() => {
    logger.info('Conexión a MongoDB establecida');
    app.listen(config.port, () => {
      logger.info(`Servidor ShipNow escuchando en el puerto ${config.port}`);
      logger.info(`Entorno: ${config.nodeEnv}`);
    });
  })
  .catch((error) => {
    logger.fatal(`Error al conectar con MongoDB: ${error.message}`);
    process.exit(1);
  });
