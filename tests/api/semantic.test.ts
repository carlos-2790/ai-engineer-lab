import { describe, expect, it } from "vitest";
import { GeminiClient } from "../../src/llm/gemini.js";
import { api } from "../../src/qa/api-client.js";
import { judge } from "../../src/qa/triage.js";

/** Validación semántica con LLM-as-judge. Requiere GEMINI_API_KEY (se omite si no hay). */
describe.skipIf(!process.env.GEMINI_API_KEY)("semántica con IA", () => {
  it("el post 1 tiene título y cuerpo coherentes (texto legible, no vacío)", async () => {
    const r = await api("GET", "/posts/1");
    const verdict = await judge(
      new GeminiClient(),
      "El título y el cuerpo son texto legible y no vacío, con aspecto de contenido de un blog.",
      r.body,
    );
    console.log(verdict);
    expect(verdict.pass, verdict.reason).toBe(true);
  }, 60_000);
});
