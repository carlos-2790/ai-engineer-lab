// Ejecutar: npm run example -- examples/rag-demo.ts
import { GeminiClient } from "../src/llm/gemini.js";
import { InMemoryVectorStore } from "../src/rag/vector-store.js";

const llm = new GeminiClient();
const store = new InMemoryVectorStore(llm);

await store.add([
  { id: "1", text: "TypeScript es un superset tipado de JavaScript." },
  { id: "2", text: "RAG combina recuperación de documentos con generación de texto." },
  { id: "3", text: "Los gatos duermen entre 12 y 16 horas al día." },
]);

console.log(await store.search("¿Qué es retrieval augmented generation?", 2));
