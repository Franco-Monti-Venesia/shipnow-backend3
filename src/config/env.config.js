import dotenv from 'dotenv';
dotenv.config();

const requiredVars = ['MONGODB_URI'];
for (const v of requiredVars) {
  if (!process.env[v]) {
    console.error(`❌ Variable de entorno faltante: ${v}`);
    process.exit(1);
  }
}

const config = {
  port:       process.env.PORT || 3000,
  mongodbUri: process.env.MONGODB_URI,
  nodeEnv:    process.env.NODE_ENV || 'development'
};

export default config;
