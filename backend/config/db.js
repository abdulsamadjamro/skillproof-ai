import mongoose from 'mongoose';
import { ENV } from './env.js';

let memoryServer = null;
let dbMode = 'unconnected';

export async function connectDB() {
  mongoose.set('strictQuery', true);

  if (ENV.mongoUri) {
    await mongoose.connect(ENV.mongoUri, {
      serverSelectionTimeoutMS: 10000,
      ...(ENV.mongoDbName ? {dbName:ENV.mongoDbName} : {}),
      ...(process.env.VERCEL === '1' ? {maxPoolSize:5,minPoolSize:0,maxIdleTimeMS:30000} : {}),
    });
    dbMode = 'mongodb_atlas_or_uri';
    return { mode: dbMode, uri: '(configured via MONGO_URI)' };
  }

  if (ENV.useInMemoryDb && ENV.nodeEnv !== 'production') {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const uri = memoryServer.getUri();
    await mongoose.connect(uri);
    dbMode = 'mongodb_memory_dev_fallback';
    return { mode: dbMode, uri };
  }

  throw new Error(
    'No MONGO_URI configured. Set MONGO_URI in backend/.env or enable USE_INMEMORY_DB=true for local development.'
  );
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

export function isDbConnected() { return mongoose.connection.readyState === 1; }

export function getDbMode() {
  return dbMode;
}
