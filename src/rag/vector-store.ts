import type { LLMClient } from "../llm/types.js";

export interface Doc {
  id: string;
  text: string;
}

export function cosine(a: number[], b: number[]): number {
  let dot = 0,
    na = 0,
    nb = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i]!,
      y = b[i]!;
    dot += x * y;
    na += x * x;
    nb += y * y;
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}

/** Chunking simple por tamaño con solapamiento. */
export function chunk(text: string, size = 500, overlap = 50): string[] {
  const out: string[] = [];
  for (let i = 0; i < text.length; i += size - overlap) out.push(text.slice(i, i + size));
  return out;
}

/** Vector store en memoria: ideal para aprender; luego migrar a pgvector/Qdrant. */
export class InMemoryVectorStore {
  private items: { doc: Doc; vector: number[] }[] = [];

  constructor(private llm: LLMClient) {}

  async add(docs: Doc[]): Promise<void> {
    const vectors = await this.llm.embed(docs.map((d) => d.text));
    docs.forEach((doc, i) => this.items.push({ doc, vector: vectors[i]! }));
  }

  async search(query: string, k = 3): Promise<(Doc & { score: number })[]> {
    const [q] = await this.llm.embed([query]);
    return this.items
      .map(({ doc, vector }) => ({ ...doc, score: cosine(q!, vector) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, k);
  }
}
