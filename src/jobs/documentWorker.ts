 import { Worker, Job } from 'bullmq';
 import IORedis from 'ioredis';
 import path from 'node:path';
 import fs from 'node:fs/promises';
 import pdfParse from 'pdf-parse';
 import mammoth from 'mammoth';
 import config from '../core/config/default.js';
 import logger from '../core/utils/logger.js';
 import { collection, connectMongo } from '../core/db/mongo.js';
 import vectorStore from '../core/vector/qdrant.js';
 import { embed } from '../core/llm/provider.js';
 import { documentQueueName } from '../modules/queue/queue.js';
 import { chunkText } from '../core/utils/text.js';

 interface DocumentRecord {
   id: string;
   userId: string;
   path: string;
   mimeType: string;
   status: 'uploaded' | 'processing' | 'processed' | 'failed';
   createdAt: Date;
   updatedAt: Date;
 }

 async function parseFile(filePath: string, mimeType: string): Promise<string> {
   if (mimeType.includes('pdf')) {
     const data = await fs.readFile(filePath);
     const res = await pdfParse(data as any);
     return res.text || '';
   }
   if (mimeType.includes('word') || filePath.endsWith('.docx')) {
     const res = await mammoth.extractRawText({ path: filePath });
     return res.value || '';
   }
   // txt
   return await fs.readFile(filePath, 'utf8');
 }

 async function processJob(job: Job) {
   const { docId } = job.data as { docId: string };
   await connectMongo();
   const docs = collection<DocumentRecord>('documents');
   const doc = await docs.findOne({ id: docId });
   if (!doc) throw new Error('Document not found');

   await docs.updateOne({ id: docId }, { $set: { status: 'processing', updatedAt: new Date() } });

   const text = await parseFile(doc.path, doc.mimeType);
   if (!text || text.trim().length === 0) throw new Error('No text extracted');

   const chunks = chunkText(text, { chunkSize: 1500, overlap: 150 });

   // Remove existing vectors for reprocessing
   await vectorStore.deleteByDoc(docId);

   const embeddings = await embed(chunks.map(c => c.chunk));

   await vectorStore.add(
     embeddings.map((emb, i) => ({
       id: `${docId}-${i}`,
       values: emb,
       metadata: { docId, chunkIndex: i, text: chunks[i].chunk, userId: doc.userId }
     }))
   );

   await docs.updateOne(
     { id: docId },
     { $set: { status: 'processed', chunks: chunks.length, updatedAt: new Date() } as any }
   );
   logger.info({ docId }, 'Document processed');
 }

 const worker = new Worker(
   documentQueueName,
   async job => {
     try {
       await processJob(job);
     } catch (e) {
       logger.error({ err: e, jobId: job.id }, 'Document processing failed');
       throw e;
     }
   },
   { connection: new IORedis(config.REDIS_URL), concurrency: 2 }
 );

 worker.on('completed', j => logger.info({ jobId: j.id }, 'Job completed'));
 worker.on('failed', (j, err) => logger.error({ jobId: j?.id, err }, 'Job failed'));

