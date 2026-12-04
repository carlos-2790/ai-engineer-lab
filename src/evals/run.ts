import { runAgent } from "../agents/agent.js";
import { GeminiClient } from "../llm/gemini.js";
import { calculator } from "../tools/builtin.js";
import { ToolRegistry } from "../tools/registry.js";

interface Case {
  name: string;
  input: string;
  check: (answer: string) => boolean;
}

const cases: Case[] = [
  { name: "usa calculadora", input: "¿Cuánto es 1234 * 5678?", check: (a) => a.replace(/[.,\s]/g, "").includes("7006652") },
];

const llm = new GeminiClient();
const tools = new ToolRegistry().register(calculator);

let passed = 0;
for (const c of cases) {
  const { answer } = await runAgent(c.input, { llm, tools });
  const ok = c.check(answer);
  if (ok) passed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${c.name}`);
}
console.log(`\n${passed}/${cases.length} casos OK`);
process.exit(passed === cases.length ? 0 : 1);
