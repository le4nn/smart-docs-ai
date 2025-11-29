 import { z } from 'zod';
 import dotenv from 'dotenv';
 dotenv.config();

 const EnvSchema = z.object({
   NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
   PORT: z.coerce.number().default(3000),
   // Mongo
   MONGO_URI: z.string().default('mongodb://localhost:27017/smart_docs_ai'),
   MONGO_DB_NAME: z.string().default('smart_docs_ai'),
   // Redis / BullMQ
   REDIS_URL: z.string().default('redis://localhost:6379'),
   // Auth
   JWT_SECRET: z.string().default('dev_secret_change_me'),
   // LLM
   GROQ_API_KEY: z.string().optional(),
   CHAT_MODEL: z.string().default('llama3-70b-8192'),
   GROQ_MODEL: z.string().default('llama3-70b-8192'),
   // Embeddings (HF inference)
   EMBEDDING_MODEL: z.string().default('intfloat/multilingual-e5-small'),
   HUGGINGFACE_API_KEY: z.string().optional(),
   // Qdrant
   QDRANT_URL: z.string().default('http://localhost:6333'),
   QDRANT_API_KEY: z.string().optional(),
   QDRANT_COLLECTION: z.string().default('smart_docs_chunks'),
   // Limits
   MAX_UPLOAD_MB: z.coerce.number().default(25),
   MAX_CONTEXT_TOKENS: z.coerce.number().default(3500),
   CACHE_TTL_SEC: z.coerce.number().default(300)
 });

 const parsed = EnvSchema.safeParse(process.env);
 if (!parsed.success) {
   // eslint-disable-next-line no-console
   console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
   throw new Error('Invalid environment configuration');
 }

 export type AppConfig = z.infer<typeof EnvSchema> & {
   pricing: Record<string, { input: number; output: number; unit: '1k_tokens' | '1m_tokens' }>;
   embeddingDimensions: Record<string, number>;
 };

  MONGO_DB_NAME: z.string().default('smart_docs_ai'),
  // Redis / BullMQ
  REDIS_URL: z.string().default('redis://localhost:6379'),
  // Auth
  JWT_SECRET: z.string().default('dev_secret_change_me'),
  // LLM
  GROQ_API_KEY: z.string().optional(),
  CHAT_MODEL: z.string().default('llama3-70b-8192'),
  GROQ_MODEL: z.string().default('llama3-70b-8192'),
  // Embeddings (HF inference)
  EMBEDDING_MODEL: z.string().default('intfloat/multilingual-e5-small'),
  HUGGINGFACE_API_KEY: z.string().optional(),
  // Qdrant
  QDRANT_URL: z.string().default('http://localhost:6333'),
  QDRANT_API_KEY: z.string().optional(),
  QDRANT_COLLECTION: z.string().default('smart_docs_chunks'),
  // Limits
  MAX_UPLOAD_MB: z.coerce.number().default(25),
  MAX_CONTEXT_TOKENS: z.coerce.number().default(3500),
  CACHE_TTL_SEC: z.coerce.number().default(300)
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  throw new Error('Invalid environment configuration');
}

export type AppConfig = z.infer<typeof EnvSchema> & {
  pricing: Record<string, { input: number; output: number; unit: '1k_tokens' | '1m_tokens' }>;
  embeddingDimensions: Record<string, number>;
};

export const config: AppConfig = {
  ...parsed.data,
  pricing: {
    // Update with actual pricing if needed
    'llama3-70b-8192': { input: 0, output: 0, unit: '1k_tokens' }
  },
  embeddingDimensions: {
    'intfloat/multilingual-e5-small': 384,
    'sentence-transformers/all-MiniLM-L6-v2': 384,
    'nomic-ai/nomic-embed-text-v1.5': 768
  }
};

export default config;
