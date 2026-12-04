import { z } from "zod";

const schema = z.object({
  GEMINI_API_KEY: z.string().min(1, "Falta GEMINI_API_KEY en .env"),
  GEMINI_MODEL: z.string().default("gemini-3.5-flash-lite"),
  EMBEDDING_MODEL: z.string().default("gemini-embedding-001"),
});

export type Env = z.infer<typeof schema>;

let cached: Env | undefined;

/** Valida las variables de entorno una sola vez (lazy, para no romper tests). */
export function getEnv(): Env {
  cached ??= schema.parse(process.env);
  return cached;
}
