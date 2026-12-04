export const BASE_URL = process.env.API_BASE_URL ?? "https://jsonplaceholder.typicode.com";

export interface ApiResponse {
  status: number;
  body: unknown;
  ms: number;
}

export async function api(
  method: string,
  path: string,
  body?: unknown,
  baseUrl = BASE_URL,
): Promise<ApiResponse> {
  const start = performance.now();
  const res = await fetch(baseUrl + path, {
    method,
    headers: { "content-type": "application/json" },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(15_000),
  });
  const text = await res.text();
  let parsed: unknown = text;
  try {
    parsed = JSON.parse(text);
  } catch {
    /* body no-JSON */
  }
  return { status: res.status, body: parsed, ms: Math.round(performance.now() - start) };
}
