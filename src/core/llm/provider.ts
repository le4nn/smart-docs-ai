 import Groq from 'groq-sdk';
import config from '../config/default.js';
import logger from '../utils/logger.js';
import { collection } from '../db/mongo.js';

type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string };

const groq = new Groq({ apiKey: (process.env.GROQ_API_KEY || (config as any).GROQ_API_KEY) as string });

async function retry<T>(fn: () => Promise<T>, retries = 3, base = 250): Promise<T> {
  let last: any;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (e: any) {
      last = e;
      const wait = base * Math.pow(2, i) + Math.floor(Math.random() * 100);
      await new Promise(r => setTimeout(r, wait));
    }
  }
  throw last;
}

export async function embed(texts: string[]): Promise<number[][]> {
  const model = config.EMBEDDING_MODEL;
  const url = `https://api-inference.huggingface.co/models/${encodeURIComponent(model)}`;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const hfKey = process.env.HUGGINGFACE_API_KEY;
  if (hfKey) headers['Authorization'] = `Bearer ${hfKey}`;
  const doReq = async () => {
    const resp = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ inputs: texts, options: { wait_for_model: true } })
    });
    if (!resp.ok) {
      const errTxt = await resp.text();
      throw new Error(`HF embeddings error ${resp.status}: ${errTxt}`);
    }
    const data = await resp.json();
    if (!Array.isArray(data) || !Array.isArray(data[0])) {
      throw new Error('Unexpected HF embeddings response shape');
    }
    // Ensure each item is a flat number[]
    return data.map((row: any) => (Array.isArray(row[0]) ? row[0] : row)) as number[][];
  };
  return retry(doReq);
}

export async function chat(messages: ChatMessage[], options?: { maxTokens?: number; temperature?: number; userId?: string }): Promise<{ content: string; usage?: { input: number; output: number; cost: number } }> {
  const model = (process.env.GROQ_MODEL || (config as any).GROQ_MODEL || config.CHAT_MODEL) as string;
  const max_tokens = options?.maxTokens ?? 512;
  const temperature = options?.temperature ?? 0.2;
  const res: any = await retry(() => groq.chat.completions.create({ model, messages, temperature, max_tokens } as any));
  const content = res.choices?.[0]?.message?.content ?? '';
  const input = res.usage?.prompt_tokens ?? 0;
  const output = res.usage?.completion_tokens ?? 0;
  const price = (config.pricing as any)[model] || { input: 0, output: 0, unit: '1k_tokens' as const };
  const denom = price.unit === '1k_tokens' ? 1000 : 1_000_000;
  const cost = (input * price.input + output * price.output) / denom;
  logger.info(`Tokens usage: input=${input}, output=${output}, cost=${cost}`);
  if (options?.userId) {
    await collection('tokens_usage').insertOne({ userId: options.userId, model, inputTokens: input, outputTokens: output, cost, createdAt: new Date() });
  }
  return { content, usage: { input, output, cost } };
}

export function buildSystemPrompt(): string {
  return 'You are Smart Docs AI. Answer using only the provided context. If the answer is unknown, say you do not know.';
}
