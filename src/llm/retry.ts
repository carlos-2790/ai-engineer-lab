const RETRYABLE = new Set([429, 500, 502, 503, 504]);

function statusOf(e: unknown): number | undefined {
  if (typeof e === "object" && e !== null) {
    if ("status" in e) return (e as { status?: number }).status;
    // timeout / error de red: tratarlo como transitorio
    if (e instanceof Error && /timeout|abort|fetch failed|ECONNRESET/i.test(`${e.name} ${e.message}`)) return 503;
  }
  return undefined;
}

/** Reintenta errores transitorios con backoff exponencial + jitter. */
export async function withRetry<T>(
  fn: () => Promise<T>,
  { retries = 4, baseMs = 1000 }: { retries?: number; baseMs?: number } = {},
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (e) {
      const status = statusOf(e);
      if (attempt >= retries || status === undefined || !RETRYABLE.has(status)) throw e;
      const delay = baseMs * 2 ** attempt + Math.random() * 250;
      console.warn(`[retry] HTTP ${status}, reintento ${attempt + 1}/${retries} en ${Math.round(delay)}ms`);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}
