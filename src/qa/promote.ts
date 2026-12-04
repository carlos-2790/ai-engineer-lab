import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { z } from "zod";
import { runCase, type CaseResult } from "./run-cases.js";
import { TestCaseSchema, type TestCase } from "./schemas.js";

const SRC = ".data/qa-cases.json";
const OUT_DIR = "tests/api/generated";
const acceptPassing = process.argv.includes("--accept-passing");

if (!existsSync(SRC)) {
  console.error(`No existe ${SRC}. Corre primero: npm run qa:ai`);
  process.exit(1);
}

const cases = z.array(TestCaseSchema).parse(JSON.parse(readFileSync(SRC, "utf8")));
mkdirSync(OUT_DIR, { recursive: true });

const slug = (s: string) => s.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();

function save(tc: TestCase, note: string) {
  const file = `${OUT_DIR}/${slug(tc.name)}.json`;
  if (existsSync(file)) return console.log(`  ↪ ya existe (${file}), se omite`);
  const meta = {
    approvedAt: new Date().toISOString(),
    model: process.env.GEMINI_MODEL ?? "desconocido",
    note,
  };
  writeFileSync(file, JSON.stringify({ meta, case: tc }, null, 2) + "\n");
  console.log(`  ✔ guardado en ${file}`);
}

function describeResult(r: CaseResult): string {
  const body = JSON.stringify(r.response?.body ?? r.error ?? null).slice(0, 120);
  return `${r.passed ? "✅ PASA" : "❌ FALLA"}  esperado ${r.testCase.expectedStatus}, recibido ${r.response?.status ?? "—"}\n  body: ${body}`;
}

const rl = createInterface({ input: process.stdin, output: process.stdout });
let saved = 0;

for (const [i, tc] of cases.entries()) {
  const r = await runCase(tc);
  console.log(`\n[${i + 1}/${cases.length}] ${tc.name}  (${tc.category})`);
  console.log(`  ${tc.method} ${tc.path} ${tc.body ? JSON.stringify(tc.body) : ""}`);
  console.log(`  motivo IA: ${tc.rationale}`);
  console.log(`  ${describeResult(r)}`);

  if (acceptPassing) {
    if (r.passed) (save(tc, "auto: pasa contra la API"), saved++);
    continue;
  }

  const options = r.passed
    ? "[a]probar / [s]altar / [q]uitar"
    : "[a]probar tal cual / [f]ijar status al recibido / [s]altar / [q]uitar";
  const ans = (await rl.question(`  ¿Qué haces? ${options} > `)).trim().toLowerCase();

  if (ans === "q") break;
  if (ans === "a") (save(tc, r.passed ? "aprobado" : "aprobado fallando (posible bug)"), saved++);
  if (ans === "f" && !r.passed && r.response) {
    save({ ...tc, expectedStatus: r.response.status }, `status corregido ${tc.expectedStatus} → ${r.response.status} por revisión humana`);
    saved++;
  }
}

rl.close();
console.log(`\n${saved} caso(s) promovidos a ${OUT_DIR}/. Ejecútalos con: npm run test:api`);
