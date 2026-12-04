import type { LLMClient } from "../llm/types.js";
import { generateObject } from "../llm/structured.js";
import { TestCasesSchema, type TestCase } from "./schemas.js";

const SYSTEM = `Eres un QA Automation senior especializado en testing de APIs REST.
Dada una spec OpenAPI, diseñas casos de prueba concretos y ejecutables.
Reglas:
- Usa paths concretos (nada de {id}).
- Cubre happy_path, negative, boundary y security.
- expectedStatus debe basarse en la spec y en el comportamiento REST estándar.
- Responde SOLO JSON con la forma: {"cases":[{name,method,path,body?,expectedStatus,expectedFields,category,rationale}]}`;

export async function generateTestCases(
  llm: LLMClient,
  spec: unknown,
  count = 12,
): Promise<TestCase[]> {
  const prompt = `Spec OpenAPI:\n${JSON.stringify(spec, null, 2)}\n\nGenera ${count} casos de prueba variados.`;
  const { cases } = await generateObject(llm, TestCasesSchema, prompt, SYSTEM);
  return cases;
}
