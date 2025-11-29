import { Queue, QueueEvents, JobsOptions } from 'bullmq';
import IORedis from 'ioredis';
import config from '../../core/config/default.js';

const connection = new IORedis(config.REDIS_URL);

export const documentQueueName = 'document-processing';
export const documentQueue = new Queue(documentQueueName, { connection });
export const documentQueueEvents = new QueueEvents(documentQueueName, { connection });

export const defaultJobOptions: JobsOptions = {
  attempts: 5,
  backoff: { type: 'exponential', delay: 5000 },
  removeOnComplete: true,
  removeOnFail: false
};

export async function enqueueDocument(docId: string) {
  await documentQueue.add('process', { docId }, defaultJobOptions);
}
