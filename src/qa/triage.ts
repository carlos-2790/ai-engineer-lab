import type { LLMClient } from "../llm/types.js";
import { generateObject } from "../llm/structured.js";
import type { CaseResult } from "./run-cases.js";
import { JudgeSchema, TriageSchema, type Triage } from "./schemas.js";

const TRIAGE_SYSTEM = `Eres un QA senior haciendo triage de tests de API fallidos.
Para cada fallo decide:
- api_bug: la API se comporta mal respecto a la spec / REST estándar.
- bad_expectation: el test esperaba algo incorrecto o no definido en la spec.
- flaky_or_env: red, timeout, rate limit, entorno.
Sé concreto y accionable. Responde SOLO JSON: {"items":[{case,verdict,explanation,suggestion}]}`;

export async function triageFailures(
  llm: LLMClient,
  spec: unknown,
  results: CaseResult[],
): Promise<Triage> {
  const failed = results.filter((r) => !r.passed).map((r) => ({
    case: r.testCase.name,
    request: { method: r.testCase.method, path: r.testCase.path, body: r.testCase.body },
    expectedStatus: r.testCase.expectedStatus,
    rationale: r.testCase.rationale,
    failures: r.failures,
    actualStatus: r.response?.status,
    actualBody: JSON.stringify(r.response?.body ?? null).slice(0, 400),
  }));
  if (failed.length === 0) return { items: [] };
  const prompt = `Spec:\n${JSON.stringify(spec)}\n\nTests fallidos:\n${JSON.stringify(failed, null, 2)}`;
  return generateObject(llm, TriageSchema, prompt, TRIAGE_SYSTEM);
}

/** LLM-as-judge: para validaciones semánticas que un assert clásico no cubre. */
export async function judge(llm: LLMClient, criteria: string, actual: unknown) {
  return generateObject(
    llm,
    JudgeSchema,
    `Criterio: ${criteria}\n\nRespuesta a evaluar:\n${JSON.stringify(actual).slice(0, 2000)}\n\nResponde JSON: {"pass":boolean,"score":0..1,"reason":string}`,
    "Eres un evaluador estricto de calidad de respuestas de API.",
  );
}
