import type { LLMClient, Message } from "../llm/types.js";
import type { ToolRegistry } from "../tools/registry.js";

export interface AgentOptions {
  llm: LLMClient;
  tools?: ToolRegistry;
  system?: string;
  maxSteps?: number;
}

export interface AgentResult {
  answer: string;
  messages: Message[];
  steps: number;
}

/** Loop ReAct básico: modelo -> tools -> modelo ... hasta respuesta final. */
export async function runAgent(input: string, opts: AgentOptions): Promise<AgentResult> {
  const { llm, tools, system, maxSteps = 8 } = opts;
  const messages: Message[] = [{ role: "user", content: input }];

  for (let step = 1; step <= maxSteps; step++) {
    const res = await llm.chat({
      ...(system ? { system } : {}),
      messages,
      ...(tools ? { tools: tools.specs() } : {}),
    });

    if (res.toolCalls.length === 0) {
      messages.push({ role: "assistant", content: res.text });
      return { answer: res.text, messages, steps: step };
    }

    messages.push({ role: "assistant", content: res.text, toolCalls: res.toolCalls, raw: res.raw });
    for (const call of res.toolCalls) {
      const output = (await tools?.execute(call.name, call.args)) ?? "Error: sin tools";
      messages.push({ role: "tool", name: call.name, content: output });
    }
  }
  throw new Error(`El agente superó maxSteps (${maxSteps})`);
}
