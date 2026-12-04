import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { GeminiClient } from "../../llm/gemini.js";
import { generateTestCases } from "../generate-cases.js";
import { runCases } from "../run-cases.js";
import { triageFailures } from "../triage.js";
import { BUGS, startMockApi, type BugId } from "./mock-api.js";

/**
 * Eval de la IA aplicada a QA, con "verdad conocida":
 *  1) Falsos positivos: casos que fallan en la API SANA (expectativas mal generadas).
 *  2) Detección: bugs sembrados que hacen fallar al menos un caso nuevo vs la API sana.
 *  3) Triage: en la API con bug, los fallos nuevos deben ser `api_bug`;
 *             los que ya fallaban en la sana deben ser `bad_expectation`.
 */
const spec = JSON.parse(readFileSync("qa/specs/mock-posts.openapi.json", "utf8"));
const llm = new GeminiClient();
const minDetection = Number(process.argv.find((a) => a.startsWith("--min-detection="))?.split("=")[1] ?? 0);

console.log("Generando casos con IA desde la spec...");
const cases = await generateTestCases(llm, spec, 15);

// 1) Baseline sobre API sana
const clean = await startMockApi([]);
const baseline = await runCases(cases, clean.url);
await clean.close();
const baselineFailed = new Set(baseline.filter((r) => !r.passed).map((r) => r.testCase.name));

// 2 y 3) Una API por bug
interface Row {
  bug: BugId;
  detected: boolean;
  caught: string[];
  triageOk: number;
  triageTotal: number;
}
const rows: Row[] = [];

for (const bug of Object.keys(BUGS) as BugId[]) {
  console.log(`Evaluando bug: ${bug}`);
  const srv = await startMockApi([bug]);
  const results = await runCases(cases, srv.url);
  await srv.close();

  const newlyFailing = results.filter((r) => !r.passed && !baselineFailed.has(r.testCase.name));
  const triage = await triageFailures(llm, spec, results);

  let ok = 0;
  for (const t of triage.items) {
    const expected = baselineFailed.has(t.case) ? "bad_expectation" : "api_bug";
    if (t.verdict === expected) ok++;
  }
  rows.push({
    bug,
    detected: newlyFailing.length > 0,
    caught: newlyFailing.map((r) => r.testCase.name),
    triageOk: ok,
    triageTotal: triage.items.length,
  });
}

const detected = rows.filter((r) => r.detected).length;
const detectionRate = detected / rows.length;
const triageOk = rows.reduce((a, r) => a + r.triageOk, 0);
const triageTotal = rows.reduce((a, r) => a + r.triageTotal, 0);
const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : "n/a");

const md = [
  `# Eval QA con IA`,
  ``,
  `- Casos generados: **${cases.length}**`,
  `- Falsos positivos en API sana: **${baselineFailed.size}/${cases.length}** (${pct(baselineFailed.size, cases.length)})`,
  `- Bugs detectados: **${detected}/${rows.length}** (${pct(detected, rows.length)})`,
  `- Precisión del triage: **${triageOk}/${triageTotal}** (${pct(triageOk, triageTotal)})`,
  ``,
  `| Bug sembrado | Descripción | Detectado | Casos que lo atraparon | Triage OK |`,
  `|---|---|---|---|---|`,
  ...rows.map(
    (r) =>
      `| ${r.bug} | ${BUGS[r.bug]} | ${r.detected ? "✅" : "❌"} | ${r.caught.join(", ") || "—"} | ${r.triageOk}/${r.triageTotal} |`,
  ),
  ``,
  `## Falsos positivos (fallan en la API sana)`,
  ...[...baselineFailed].map((n) => `- ${n}`),
].join("\n");

mkdirSync(".data", { recursive: true });
writeFileSync(".data/eval-report.md", md);
console.log("\n" + md);

if (detectionRate < minDetection) {
  console.error(`\nDetección ${pct(detected, rows.length)} < mínimo exigido`);
  process.exit(1);
}
