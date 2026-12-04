# AI Engineer Lab (TypeScript)

Proyecto de aprendizaje para practicar los pilares de AI Engineering.

## Estructura

```
src/
  config/    env.ts           Variables de entorno validadas con Zod
  llm/       types.ts         Interfaz LLMClient (agnóstica del proveedor)
             gemini.ts        Adapter de Gemini (chat, tools, embeddings)
  tools/     registry.ts      Registro de tools con validación Zod
             builtin.ts       Tools de ejemplo
  agents/    agent.ts         Loop de agente (tool calling)
  rag/       vector-store.ts  Chunking + vector store en memoria
  evals/     run.ts           Evals simples (PASS/FAIL)
  index.ts                    CLI de entrada
tests/                        Vitest con LLM falso (sin red)
examples/                     Experimentos sueltos
```

## Setup

```bash
npm install
cp .env.example .env     # (Windows: copy .env.example .env) y pon tu GEMINI_API_KEY
npm run typecheck
npm test
npm start -- "¿Cuánto es 23 * 19?"
```

API key gratis: https://aistudio.google.com/apikey

## QA Automation + IA (`src/qa/`, `tests/api/`)

| Qué | Dónde | Comando |
|---|---|---|
| Tests unitarios (LLM falso, sin red) | `tests/unit` | `npm test` |
| Tests de API clásicos + contrato Zod | `tests/api/posts.test.ts` | `npm run test:api` |
| Validación semántica (LLM-as-judge) | `tests/api/semantic.test.ts` | `npm run test:api` |
| Pipeline IA: genera casos desde OpenAPI → ejecuta → triage | `src/qa/run.ts` | `npm run qa:ai` |

Salida del pipeline: `.data/qa-report.md` y `.data/qa-cases.json`.
Para probar otra API: agrega su spec en `qa/specs/` y corre `npm run qa:ai -- qa/specs/<spec>.json`
(el ejecutor usa `API_BASE_URL` si la defines).

Principio: la IA **genera** y **explica**, pero el veredicto base (status, contrato) es determinista.

## Flujo de trabajo con agentes

Reglas en [AGENTS.md](AGENTS.md). Roles en `.agents/agents/` (orchestrator · implementer · mechanic · reviewer),
skills en `.agents/skills/`, planes por checkpoints en `plans/` (ver [plans/README.md](plans/README.md)).

## Scripts

`start`, `dev`, `test`, `typecheck`, `build`, `eval`, `example -- <archivo>`

## Roadmap de aprendizaje

1. [x] Chat + tool calling + agent loop
2. [ ] Salida estructurada (Zod + JSON schema)
3. [ ] RAG: chunking, embeddings, reranking, persistencia (pgvector)
4. [ ] Memoria de conversación y streaming
5. [ ] Evals más robustos (LLM-as-judge)
6. [ ] Observabilidad (tracing, costos, latencia)
7. [ ] API HTTP (Hono/Fastify) y despliegue
