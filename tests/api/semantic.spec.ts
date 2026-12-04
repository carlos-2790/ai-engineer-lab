import { expect, test } from "@playwright/test";
import { GeminiClient } from "../../src/llm/gemini.js";
import { judge } from "../../src/qa/triage.js";

/** Validación semántica con LLM-as-judge en Playwright. Se omite si no hay GEMINI_API_KEY. */
test.describe("semántica con IA", () => {
  test.skip(!process.env.GEMINI_API_KEY, "Requiere GEMINI_API_KEY en .env");

  test("el post 1 tiene título y cuerpo coherentes (texto legible, no vacío)", async ({ request }) => {
    test.setTimeout(60_000);
    const res = await request.get("/posts/1");
    expect(res.status()).toBe(200);
    const body = await res.json();

    const verdict = await judge(
      new GeminiClient(),
      "El título y el cuerpo son texto legible y no vacío, con aspecto de contenido de un blog.",
      body,
    );
    expect(verdict.pass, verdict.reason).toBe(true);
  });
});
