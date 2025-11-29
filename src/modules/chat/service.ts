import LRUCache from 'lru-cache';
import config from '../../core/config/default.js';
import { retrieveAndAnswer } from '../rag/service.js';
import { collection } from '../../core/db/mongo.js';

const cache = new LRUCache<string, { answer: string; context: string[] }>({ ttl: config.CACHE_TTL_SEC * 1000, max: 1000 });

function key(userId: string, q: string, topK: number) {
  return `${userId}:${topK}:${q}`;
}

export async function queryChat(params: { userId: string; question: string; topK?: number; sessionId?: string; history?: { role: 'user' | 'assistant'; content: string }[] }) {
  const topK = params.topK ?? 6;
  const k = key(params.userId, params.question, topK);
  if (cache.has(k)) {
    const hit = cache.get(k)!;
    await collection('chats').insertOne({ sessionId: params.sessionId ?? 'default', userId: params.userId, question: params.question, answer: hit.answer, cached: true, createdAt: new Date() } as any);
    return { answer: hit.answer, context: hit.context, cached: true };
  }
  const res = await retrieveAndAnswer({ userId: params.userId, question: params.question, topK, history: params.history });
  cache.set(k, { answer: res.answer, context: res.context });
  await collection('chats').insertOne({ sessionId: params.sessionId ?? 'default', userId: params.userId, question: params.question, answer: res.answer, createdAt: new Date(), usage: res.usage } as any);
  return { ...res, cached: false };
}
