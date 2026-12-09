import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from './env';

let memServer: MongoMemoryServer | null = null;

export type DbMode = 'EXTERNAL_MONGODB' | 'EMBEDDED_MONGODB_DEV';
let dbMode: DbMode = 'EMBEDDED_MONGODB_DEV';

export function getDbMode(): DbMode {
  return dbMode;
}

export async function connectDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;

  if (env.mongoUri) {
    dbMode = 'EXTERNAL_MONGODB';
    await mongoose.connect(env.mongoUri);
    return;
  }

  memServer = await MongoMemoryServer.create({
    instance: { dbName: 'buildcore' },
  });
  dbMode = 'EMBEDDED_MONGODB_DEV';
  await mongoose.connect(memServer.getUri());
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  if (memServer) {
    await memServer.stop();
    memServer = null;
  }
}
