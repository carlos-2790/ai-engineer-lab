import { z } from "zod";

/** Contrato del recurso: si la API cambia, estos schemas rompen los tests. */
export const PostSchema = z.object({
  id: z.number().int(),
  userId: z.number().int(),
  title: z.string(),
  body: z.string(),
});

export const PostListSchema = z.array(PostSchema);

/** Un caso de prueba generado por el LLM (se valida antes de ejecutarse). */
export const TestCaseSchema = z.object({
  name: z.string(),
  method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]),
  /** Path concreto, sin placeholders. Ej: /posts/1 */
  path: z.string().startsWith("/"),
  body: z.record(z.string(), z.unknown()).optional(),
  expectedStatus: z.number().int(),
  /** Campos que deben existir en la respuesta (objeto, o primer item si es array). */
  expectedFields: z.array(z.string()).default([]),
  category: z.enum(["happy_path", "negative", "boundary", "security"]),
  rationale: z.string(),
});
export type TestCase = z.infer<typeof TestCaseSchema>;

export const TestCasesSchema = z.object({ cases: z.array(TestCaseSchema).min(1) });

export const TriageSchema = z.object({
  items: z.array(
    z.object({
      case: z.string(),
      verdict: z.enum(["api_bug", "bad_expectation", "flaky_or_env"]),
      explanation: z.string(),
      suggestion: z.string(),
    }),
  ),
});
export type Triage = z.infer<typeof TriageSchema>;

export const JudgeSchema = z.object({
  pass: z.boolean(),
  score: z.number().min(0).max(1),
  reason: z.string(),
});
