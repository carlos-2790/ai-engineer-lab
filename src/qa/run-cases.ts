import { api, type ApiResponse } from "./api-client.js";
import type { TestCase } from "./schemas.js";

export interface CaseResult {
  testCase: TestCase;
  passed: boolean;
  failures: string[];
  response?: ApiResponse;
  error?: string;
}

function firstObject(body: unknown): Record<string, unknown> | undefined {
  const v = Array.isArray(body) ? body[0] : body;
  return typeof v === "object" && v !== null ? (v as Record<string, unknown>) : undefined;
}

/** Ejecución determinista: la IA genera los casos, pero el veredicto base NO lo da la IA. */
export async function runCase(tc: TestCase, baseUrl?: string): Promise<CaseResult> {
  const failures: string[] = [];
  try {
    const response = await api(tc.method, tc.path, tc.body, baseUrl);
    if (response.status !== tc.expectedStatus) {
      failures.push(`status esperado ${tc.expectedStatus}, recibido ${response.status}`);
    }
    if (tc.expectedFields.length) {
      const obj = firstObject(response.body);
      for (const f of tc.expectedFields) {
        if (!obj || !(f in obj)) failures.push(`falta el campo "${f}" en la respuesta`);
      }
    }
    return { testCase: tc, passed: failures.length === 0, failures, response };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    return { testCase: tc, passed: false, failures: [`error de red: ${error}`], error };
  }
}

export async function runCases(cases: TestCase[], baseUrl?: string): Promise<CaseResult[]> {
  const results: CaseResult[] = [];
  for (const tc of cases) results.push(await runCase(tc, baseUrl));
  return results;
}
