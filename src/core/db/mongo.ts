 import { MongoClient, Db, Collection, Document } from 'mongodb';
import config from '../config/default.js';
import logger from '../utils/logger.js';

let client: MongoClient | null = null;
let db: Db | null = null;

export async function connectMongo(): Promise<Db> {
  if (db) return db;
  client = new MongoClient(config.MONGO_URI);
  await client.connect();
  db = client.db(config.MONGO_DB_NAME);
  logger.info({ db: db.databaseName, uri: config.MONGO_URI.split('@').pop() }, 'Connected to MongoDB');
  await ensureIndexes();
  return db;
}

async function ensureIndexes() {
  const d = await connectMongo();
  await d.collection('users').createIndexes([
    { key: { email: 1 }, unique: true }
  ]);
  await d.collection('documents').createIndexes([
    { key: { userId: 1, createdAt: -1 } },
    { key: { status: 1 } }
  ]);
  await d.collection('tokens_usage').createIndexes([
    { key: { userId: 1, createdAt: -1 } }
  ]);
  await d.collection('chats').createIndexes([
    { key: { sessionId: 1, createdAt: -1 } }
  ]);
}

export function getDb(): Db {
  if (!db) throw new Error('MongoDB not connected');
  return db;
}

export function collection<T extends Document = Document>(name: string): Collection<T> {
  return getDb().collection<T>(name);
}

export async function disconnectMongo() {
  if (client) await client.close();
  client = null;
  db = null;
}
