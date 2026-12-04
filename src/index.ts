import { runAgent } from "./agents/agent.js";
import { GeminiClient } from "./llm/gemini.js";
import { calculator, currentTime } from "./tools/builtin.js";
import { ToolRegistry } from "./tools/registry.js";

const question = process.argv.slice(2).join(" ") || "¿Qué hora es y cuánto es 23 * 19?";

const tools = new ToolRegistry().register(calculator).register(currentTime);
const { answer, steps } = await runAgent(question, {
  llm: new GeminiClient(),
  tools,
  system: "Eres un asistente conciso. Usa las tools cuando ayuden.",
});

console.log(`\n${answer}\n(pasos: ${steps})`);
