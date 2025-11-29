import path from 'node:path';
import { v4 as uuidv4 } from 'uuid';
import { collection } from '../../core/db/mongo.js';
import { enqueueDocument } from '../queue/queue.js';

export async function createDocumentAndQueue(userId: string, file: Express.Multer.File) {
  const id = uuidv4();
  const doc = {
    id,
    userId,
    path: file.path,
    fileName: file.filename,
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    status: 'uploaded',
    createdAt: new Date(),
    updatedAt: new Date()
  };
  await collection('documents').insertOne(doc as any);
  await enqueueDocument(id);
  return { id };
}

export async function getDocumentStatus(id: string, userId: string) {
  const doc = await collection('documents').findOne({ id, userId });
  if (!doc) return null;
  return { id: doc.id, status: doc.status, chunks: (doc as any).chunks ?? 0 };
}
