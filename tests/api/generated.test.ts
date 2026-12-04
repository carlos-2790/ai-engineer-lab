import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { runCase } from "../../src/qa/run-cases.js";
import { TestCaseSchema } from "../../src/qa/schemas.js";

const DIR = "tests/api/generated";
const FileSchema = z.object({ meta: z.record(z.string(), z.unknown()), case: TestCaseSchema });

const files = existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith(".json")) : [];

/** Casos generados por IA y APROBADOS por una persona: ejecución determinista, sin IA. */
describe("casos aprobados (generados por IA)", () => {
  if (files.length === 0) it.skip("aún no hay casos aprobados (usa npm run qa:promote)", () => {});

  for (const file of files) {
    const { case: tc, meta } = FileSchema.parse(JSON.parse(readFileSync(`${DIR}/${file}`, "utf8")));
    it(`[${tc.category}] ${tc.name}`, async () => {
      const r = await runCase(tc);
      expect(r.failures, `aprobado ${String(meta.approvedAt)} (${String(meta.model)})`).toEqual([]);
    });
  }
});
