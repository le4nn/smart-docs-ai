 import { QdrantClient } from '@qdrant/js-client-rest';
import config from '../config/default.js';
import logger from '../utils/logger.js';

export interface VectorRecordMeta {
  docId: string;
  chunkIndex: number;
  text: string;
  userId?: string;
}

export interface VectorStore {
  add(vectors: { id: string; values: number[]; metadata: VectorRecordMeta }[]): Promise<void>;
  search(query: number[], topK: number, filter?: { must?: Array<{ key: string; match: { value: string | number } }> }): Promise<{
    id: string;
    score: number;
    metadata: VectorRecordMeta;
  }[]>;
  deleteByDoc(docId: string): Promise<void>;
}

class QdrantStore implements VectorStore {
  private client: QdrantClient;
  private collection: string;
  private dims: number;

  constructor() {
    this.client = new QdrantClient({ url: config.QDRANT_URL, apiKey: config.QDRANT_API_KEY });
    this.collection = config.QDRANT_COLLECTION;
    this.dims = config.embeddingDimensions[config.EMBEDDING_MODEL] ?? 1536;
  }

  private async ensureCollection() {
    try {
      const exists = await (this.client as any)
        .getCollections()
        .then((r: any) => r.collections?.some((c: any) => c.name === this.collection));
      if (!exists) {
        await (this.client as any).createCollection(this.collection, {
          vectors: { size: this.dims, distance: 'Cosine' }
        });
        logger.info({ collection: this.collection }, 'Qdrant collection created');
      }
    } catch (e) {
      logger.error({ err: e }, 'Failed ensuring Qdrant collection');
      throw e;
    }
  }

  async add(vectors: { id: string; values: number[]; metadata: VectorRecordMeta }[]) {
    await this.ensureCollection();
    await (this.client as any).upsert(this.collection, {
      points: vectors.map(v => ({ id: v.id, vector: v.values, payload: v.metadata }))
    });
  }

  async search(query: number[], topK: number, filter?: { must?: Array<{ key: string; match: { value: string | number } }> }) {
    await this.ensureCollection();
    const res: any[] = await (this.client as any).search(this.collection, {
      vector: query,
      limit: topK,
      with_payload: true,
      score_threshold: 0.0,
      filter
    });
    return res.map((p: any) => ({ id: String(p.id), score: p.score ?? 0, metadata: p.payload as any }));
  }

  async deleteByDoc(docId: string) {
    await this.ensureCollection();
    await (this.client as any).delete(this.collection, {
      filter: { must: [{ key: 'docId', match: { value: docId } }] }
    });
  }
}

export const vectorStore: VectorStore = new QdrantStore();
export default vectorStore;
