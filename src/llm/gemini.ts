import { GoogleGenAI, type Content } from "@google/genai";
import { getEnv } from "../config/env.js";
import { withRetry } from "./retry.js";
import type { ChatRequest, ChatResponse, LLMClient, Message } from "./types.js";

function toContents(messages: Message[]): Content[] {
  return messages.map((m): Content => {
    if (m.role === "user") return { role: "user", parts: [{ text: m.content }] };
    if (m.role === "tool") {
      return {
        role: "user",
        parts: [{ functionResponse: { name: m.name, response: { result: m.content } } }],
      };
    }
    if (m.raw) return m.raw as Content;
    const parts: NonNullable<Content["parts"]> = [];
    if (m.content) parts.push({ text: m.content });
    for (const c of m.toolCalls ?? []) parts.push({ functionCall: { name: c.name, args: c.args } });
    return { role: "model", parts };
  });
}

export class GeminiClient implements LLMClient {
  private ai: GoogleGenAI;
  private model: string;
  private embeddingModel: string;

  constructor() {
    const env = getEnv();
    this.ai = new GoogleGenAI({
      apiKey: env.GEMINI_API_KEY,
      httpOptions: { timeout: 20_000 },
    });
    this.model = env.GEMINI_MODEL;
    this.embeddingModel = env.EMBEDDING_MODEL;
  }

  async chat(req: ChatRequest): Promise<ChatResponse> {
    const res = await withRetry(() => this.ai.models.generateContent({
      model: this.model,
      contents: toContents(req.messages),
      config: {
        ...(req.system ? { systemInstruction: req.system } : {}),
        ...(req.json ? { responseMimeType: "application/json" } : {}),
        ...(req.tools?.length
          ? {
              tools: [
                {
                  functionDeclarations: req.tools.map((t) => ({
                    name: t.name,
                    description: t.description,
                    parametersJsonSchema: t.parameters,
                  })),
                },
              ],
            }
          : {}),
      },
    }));
    return {
      raw: res.candidates?.[0]?.content,
      text: res.text ?? "",
      toolCalls: (res.functionCalls ?? []).map((c) => ({
        name: c.name ?? "",
        args: (c.args ?? {}) as Record<string, unknown>,
      })),
    };
  }

  async embed(texts: string[]): Promise<number[][]> {
    const res = await withRetry(() => this.ai.models.embedContent({
      model: this.embeddingModel,
      contents: texts,
    }));
    return (res.embeddings ?? []).map((e) => e.values ?? []);
  }
}
