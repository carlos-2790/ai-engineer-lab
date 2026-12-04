import { existsSync, readdirSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { z } from "zod";
import { TestCaseSchema } from "../../src/qa/schemas.js";

const DIR = "tests/api/generated";
const FileSchema = z.object({ meta: z.record(z.string(), z.unknown()), case: TestCaseSchema });

const files = existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith(".json")).sort() : [];

function firstObject(body: unknown): Record<string, unknown> | undefined {
  const v = Array.isArray(body) ? body[0] : body;
  return typeof v === "object" && v !== null ? (v as Record<string, unknown>) : undefined;
}

/** Casos generados por IA y aprobados por humanos: ejecución determinista en Playwright, sin IA. */
test.describe("casos aprobados (generados por IA)", () => {
  if (files.length === 0) {
    test.skip("aún no hay casos aprobados (usa npm run qa:promote)", () => {});
  }

  for (const file of files) {
    const { case: tc, meta } = FileSchema.parse(JSON.parse(readFileSync(`${DIR}/${file}`, "utf8")));
    test(`[${tc.category}] ${tc.name}`, async ({ request }) => {
      const res = await request.fetch(tc.path, {
        method: tc.method,
        ...(tc.body !== undefined ? { data: tc.body } : {}),
      });

      const context = `aprobado ${String(meta.approvedAt)} (${String(meta.model)})`;
      expect(res.status(), context).toBe(tc.expectedStatus);

      if (tc.expectedFields.length > 0) {
        const text = await res.text();
        let body: unknown = text;
        try {
          body = JSON.parse(text);
        } catch {
          /* body no-JSON */
        }
        const obj = firstObject(body);
        for (const field of tc.expectedFields) {
          expect(Boolean(obj && field in obj), `falta campo "${field}" — ${context}`).toBe(true);
        }
      }
    });
  }
});
