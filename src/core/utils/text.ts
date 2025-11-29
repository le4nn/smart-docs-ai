export function estimateTokens(text: string): number {
  // Rough heuristic: 1 token ≈ 4 chars (English). Safer: 1 token ≈ 0.75 words.
  if (!text) return 0;
  return Math.max(1, Math.ceil(text.length / 4));
}

export function chunkText(
  text: string,
  opts: { chunkSize?: number; overlap?: number }
): { chunk: string; index: number }[] {
  const size = opts.chunkSize ?? 1200; // ~300 tokens
  const overlap = opts.overlap ?? 100;
  const chunks: { chunk: string; index: number }[] = [];
  let start = 0;
  let idx = 0;
  while (start < text.length) {
    const end = Math.min(text.length, start + size);
    const slice = text.slice(start, end);
    chunks.push({ chunk: slice, index: idx++ });
    start = end - overlap;
    if (start < 0) start = 0;
  }
  return chunks;
}

export function trimToMaxTokens(texts: string[], maxTokens: number): string[] {
  const result: string[] = [];
  let total = 0;
  for (const t of texts) {
    const tok = estimateTokens(t);
    if (total + tok > maxTokens) break;
    result.push(t);
    total += tok;
  }
  return result;
}
