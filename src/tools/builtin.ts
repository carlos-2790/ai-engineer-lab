import { z } from "zod";
import { defineTool } from "./registry.js";

export const calculator = defineTool({
  name: "calculator",
  description: "Suma, resta, multiplica o divide dos números.",
  schema: z.object({
    op: z.enum(["add", "sub", "mul", "div"]),
    a: z.number(),
    b: z.number(),
  }),
  run({ op, a, b }) {
    const r = { add: a + b, sub: a - b, mul: a * b, div: a / b }[op];
    return String(r);
  },
});

export const currentTime = defineTool({
  name: "current_time",
  description: "Devuelve la fecha y hora actual en ISO 8601.",
  schema: z.object({}),
  run: () => new Date().toISOString(),
});
