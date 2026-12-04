import { z } from "zod";
import type { ToolSpec } from "../llm/types.js";

export interface Tool<S extends z.ZodType = z.ZodType> {
  name: string;
  description: string;
  schema: S;
  run(args: z.infer<S>): Promise<string> | string;
}

export function defineTool<S extends z.ZodType>(tool: Tool<S>): Tool<S> {
  return tool;
}

export class ToolRegistry {
  private tools = new Map<string, Tool>();

  register(tool: Tool<any>): this {
    this.tools.set(tool.name, tool);
    return this;
  }

  specs(): ToolSpec[] {
    return [...this.tools.values()].map((t) => ({
      name: t.name,
      description: t.description,
      parameters: z.toJSONSchema(t.schema) as Record<string, unknown>,
    }));
  }

  /** Valida args con Zod y nunca lanza: el error vuelve al modelo para que se corrija. */
  async execute(name: string, args: unknown): Promise<string> {
    const tool = this.tools.get(name);
    if (!tool) return `Error: tool "${name}" no existe`;
    const parsed = tool.schema.safeParse(args);
    if (!parsed.success) return `Error de argumentos: ${z.prettifyError(parsed.error)}`;
    try {
      return await tool.run(parsed.data);
    } catch (e) {
      return `Error ejecutando ${name}: ${e instanceof Error ? e.message : String(e)}`;
    }
  }
}
