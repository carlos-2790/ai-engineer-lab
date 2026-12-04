import { z } from "zod";
import type { LLMClient, Message } from "./types.js";

/**
 * Salida estructurada: pide JSON, valida con Zod y, si falla,
 * le devuelve el error al modelo para que se autocorrija.
 */
export async function generateObject<S extends z.ZodType>(
  llm: LLMClient,
  schema: S,
  prompt: string,
  system?: string,
  maxAttempts = 3,
): Promise<z.infer<S>> {
  const messages: Message[] = [{ role: "user", content: prompt }];
  let lastError = "";

  for (let i = 0; i < maxAttempts; i++) {
    const res = await llm.chat({ ...(system ? { system } : {}), messages, json: true });
    const text = res.text.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
    try {
      return schema.parse(JSON.parse(text));
    } catch (e) {
      lastError = e instanceof z.ZodError ? z.prettifyError(e) : String(e);
      messages.push(
        { role: "assistant", content: text },
        { role: "user", content: `Tu JSON es inválido:\n${lastError}\nCorrígelo y responde solo JSON.` },
      );
    }
  }
  throw new Error(`No se obtuvo JSON válido tras ${maxAttempts} intentos: ${lastError}`);
}
