import { describe, expect, it } from "vitest";
import { runAgent } from "../../src/agents/agent.js";
import type { ChatResponse, LLMClient } from "../../src/llm/types.js";
import { calculator } from "../../src/tools/builtin.js";
import { ToolRegistry } from "../../src/tools/registry.js";
import { cosine } from "../../src/rag/vector-store.js";

/** LLM falso: primero pide la tool, luego responde. Tests rápidos, sin red. */
function fakeLLM(): LLMClient {
  const responses: ChatResponse[] = [
    { text: "", toolCalls: [{ name: "calculator", args: { op: "mul", a: 6, b: 7 } }] },
    { text: "42", toolCalls: [] },
  ];
  return { chat: async () => responses.shift()!, embed: async (t) => t.map(() => [1, 0]) };
}

describe("agent", () => {
  it("ejecuta tools y devuelve la respuesta final", async () => {
    const tools = new ToolRegistry().register(calculator);
    const r = await runAgent("6*7", { llm: fakeLLM(), tools });
    expect(r.answer).toBe("42");
    expect(r.steps).toBe(2);
  });

  it("devuelve error al modelo si los args son inválidos", async () => {
    const tools = new ToolRegistry().register(calculator);
    expect(await tools.execute("calculator", { op: "pow" })).toMatch(/Error/);
  });
});

describe("rag", () => {
  it("cosine de vectores iguales = 1", () => {
    expect(cosine([1, 2], [1, 2])).toBeCloseTo(1);
  });
});
