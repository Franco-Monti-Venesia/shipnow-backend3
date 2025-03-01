import config from './config/env.config.js';
import mongoose from 'mongoose';
import app from './app.js';

mongoose.connect(config.mongodbUri)
  .then(() => {
    console.log('✅ Conectado a MongoDB');
    app.listen(config.port, () => {
      console.log(`✅ Servidor corriendo en http://localhost:${config.port}`);
      console.log(`   Entorno: ${config.nodeEnv}`);
    });
  })
  .catch((error) => {
    console.error('❌ Error al conectar con MongoDB:', error.message);
    process.exit(1);
  });
