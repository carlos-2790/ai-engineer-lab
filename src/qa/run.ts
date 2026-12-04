import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { GeminiClient } from "../llm/gemini.js";
import { generateTestCases } from "./generate-cases.js";
import { runCases } from "./run-cases.js";
import { triageFailures } from "./triage.js";

const specPath = process.argv[2] ?? "qa/specs/jsonplaceholder.openapi.json";
const spec = JSON.parse(readFileSync(specPath, "utf8"));
const llm = new GeminiClient();

console.log("1/3 Generando casos con IA...");
const cases = await generateTestCases(llm, spec);

console.log(`2/3 Ejecutando ${cases.length} casos contra la API...`);
const results = await runCases(cases);

console.log("3/3 Triage de fallos con IA...");
const triage = await triageFailures(llm, spec, results);

const passed = results.filter((r) => r.passed).length;
const lines = [
  `# Reporte QA con IA`,
  ``,
  `**${passed}/${results.length}** casos pasaron.`,
  ``,
  `| Caso | Categoría | Resultado | Detalle |`,
  `|---|---|---|---|`,
  ...results.map(
    (r) =>
      `| ${r.testCase.name} | ${r.testCase.category} | ${r.passed ? "✅" : "❌"} | ${r.failures.join("; ")} |`,
  ),
  ``,
  `## Triage`,
  ...triage.items.map(
    (t) => `- **${t.case}** → \`${t.verdict}\`: ${t.explanation}\n  - Sugerencia: ${t.suggestion}`,
  ),
];

mkdirSync(".data", { recursive: true });
writeFileSync(".data/qa-cases.json", JSON.stringify(cases, null, 2));
writeFileSync(".data/qa-report.md", lines.join("\n"));
console.log(`\n${passed}/${results.length} OK. Reporte: .data/qa-report.md  | Casos: .data/qa-cases.json`);
