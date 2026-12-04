---
name: add-agent-tool
description: >-
  Crea una nueva tool para el agente del repo (src/tools) con validación Zod, registro
  y test unitario con LLM falso. Usar cuando el usuario pide "agrega una tool",
  "que el agente pueda hacer X" o al construir agentes como el explorador de APIs.
---

# Agregar una tool al agente

## Pasos
1. Define la tool con `defineTool` (ver `src/tools/builtin.ts`):
   - `name` en snake_case, `description` que diga **cuándo** usarla (el modelo decide con ella).
   - `schema` Zod estricto; usa `.describe()` en campos no obvios.
   - `run` devuelve `string`. Errores esperables ⇒ devuelve texto de error (el registry ya captura excepciones y las devuelve al modelo).
2. Ubicación: tools genéricas en `src/tools/builtin.ts`; tools de dominio QA en `src/tools/qa.ts`.
3. **Guardrails obligatorios** si la tool tiene efectos (HTTP, filesystem):
   - allowlist de hosts/rutas (p.ej. solo `API_BASE_URL` o `127.0.0.1`);
   - métodos destructivos (`DELETE`, `PUT`, `PATCH`) deshabilitados salvo flag explícito;
   - timeout y tamaño máximo de respuesta (trunca lo que se devuelve al modelo).
4. Registra la tool donde se use: `new ToolRegistry().register(miTool)`.
5. Test en `tests/unit/<tool>.test.ts`:
   - ejecución directa con args válidos;
   - args inválidos ⇒ `registry.execute` devuelve `Error de argumentos`;
   - flujo de agente con LLM falso que pide la tool (patrón de `tests/unit/agent.test.ts`);
   - guardrails: host no permitido / método destructivo ⇒ rechazado.

## Validación
- `npm run verify` en verde.
- `registry.specs()` incluye la tool con un JSON Schema razonable (inspecciónalo en el test si es complejo).
