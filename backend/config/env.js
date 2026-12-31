import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const ENV = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGO_URI || process.env.MONGODB_URI || '',
  mongoDbName: process.env.MONGO_DB_NAME || (process.env.MONGODB_URI && !process.env.MONGO_URI ? 'skillproof' : undefined),
  useInMemoryDb: process.env.USE_INMEMORY_DB === 'true',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminSetupKey: process.env.ADMIN_SETUP_KEY || '',
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@skillproof.example',
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || '',
  aiProvider: process.env.AI_PROVIDER || 'gemini',
  aiApiKey: process.env.AI_API_KEY || '',
  aiBaseUrl: process.env.AI_BASE_URL || '',
  aiModel: process.env.AI_MODEL || 'gemini-2.0-flash',
  paymentGatewayEnabled: process.env.PAYMENT_GATEWAY_ENABLED === 'true',
  paymentProvider: process.env.PAYMENT_PROVIDER || 'safepay',
  safepayEnvironment: process.env.SAFEPAY_ENVIRONMENT || 'sandbox',
  safepayApiKey: process.env.SAFEPAY_API_KEY || '',
  safepaySecretKey: process.env.SAFEPAY_SECRET_KEY || '',
  safepayWebhookSecret: process.env.SAFEPAY_WEBHOOK_SECRET || '',
};

export function assertRequiredEnv() {
  if (!ENV.jwtSecret || ENV.jwtSecret.length < 16 || ENV.jwtSecret.startsWith('REPLACE_WITH_')) {
    throw new Error('JWT_SECRET must be a generated secret (minimum 16 characters); replace the example placeholder.');
  }
  if (ENV.nodeEnv === 'production' && !ENV.mongoUri) {
    throw new Error('MONGO_URI is required in production.');
  }
}
