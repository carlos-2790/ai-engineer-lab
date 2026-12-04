/** Contrato independiente del proveedor: cambiar de Gemini a otro = nuevo adapter. */
export type Message =
  | { role: "user"; content: string }
  | { role: "assistant"; content: string; toolCalls?: ToolCall[]; raw?: unknown }
  | { role: "tool"; name: string; content: string };

export interface ToolCall {
  name: string;
  args: Record<string, unknown>;
}

export interface ToolSpec {
  name: string;
  description: string;
  /** JSON Schema de los parámetros */
  parameters: Record<string, unknown>;
}

export interface ChatRequest {
  system?: string;
  messages: Message[];
  tools?: ToolSpec[];
  /** Pide al modelo responder JSON válido. */
  json?: boolean;
}

export interface ChatResponse {
  text: string;
  toolCalls: ToolCall[];
  /** Mensaje original del proveedor (p.ej. con thought signatures); reenviarlo tal cual. */
  raw?: unknown;
}

export interface LLMClient {
  chat(req: ChatRequest): Promise<ChatResponse>;
  embed(texts: string[]): Promise<number[][]>;
}
