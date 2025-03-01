import dotenv from 'dotenv';
dotenv.config();

const requiredVars = ['MONGODB_URI'];

for (const varName of requiredVars) {
  if (!process.env[varName]) {
    console.error(`❌ Variable de entorno faltante: ${varName}`);
    console.error(`   Asegurate de definirla en tu archivo .env`);
    process.exit(1);
  }
}

const config = {
  port: process.env.PORT || 3000,
  mongodbUri: process.env.MONGODB_URI,
  nodeEnv: process.env.NODE_ENV || 'development'
};

export default config;
