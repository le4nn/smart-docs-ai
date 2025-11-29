import vectorStore from '../../core/vector/qdrant.js';
import { embed, buildSystemPrompt, chat as llmChat } from '../../core/llm/provider.js';
import config from '../../core/config/default.js';
import { trimToMaxTokens } from '../../core/utils/text.js';

function scoreOverlap(a: string, b: string): number {
  const at = new Set(a.toLowerCase().split(/[^a-z0-9]+/g).filter(Boolean));
  const bt = new Set(b.toLowerCase().split(/[^a-z0-9]+/g).filter(Boolean));
  let inter = 0;
  for (const t of at) if (bt.has(t)) inter++;
  return inter / Math.max(1, Math.min(at.size, bt.size));
}

export async function retrieveAndAnswer(params: { userId: string; question: string; topK?: number; history?: { role: 'user' | 'assistant'; content: string }[] }): Promise<{ answer: string; context: string[]; usage?: { input: number; output: number; cost: number } }> {
  const { userId, question } = params;
  const topK = params.topK ?? 6;
  const [qvec] = await embed([question]);
  const results = await vectorStore.search(qvec, topK * 2, { must: [{ key: 'userId', match: { value: userId } }] });
  // Rerank by token overlap
  const reranked = results
    .map(r => ({ ...r, _score: scoreOverlap(question, r.metadata.text) }))
    .sort((a, b) => b._score - a._score)
    .slice(0, topK);
  const texts = reranked.map(r => r.metadata.text);
  const trimmed = trimToMaxTokens(texts, config.MAX_CONTEXT_TOKENS);
  const contextBlock = trimmed.map((t, i) => `[#${i + 1}] ${t}`).join('\n---\n');

  const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
    { role: 'system', content: buildSystemPrompt() }
  ];
  if (params.history && params.history.length) messages.push(...params.history.slice(-8));
  messages.push({ role: 'user', content: `Use the CONTEXT to answer. If not present, say you don't know.\n\nCONTEXT:\n${contextBlock}\n\nQUESTION: ${question}` });
  const res = await llmChat(messages, { maxTokens: 512, userId });
  return { answer: res.content, context: trimmed, usage: res.usage };
}
