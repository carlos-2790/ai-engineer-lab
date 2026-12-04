# AI Engineer Lab — QA Automation de APIs (TypeScript + Playwright)

Laboratorio práctico de **AI Engineering aplicado a QA Automation de APIs**, construido en TypeScript (Node ≥ 20, ESM).

Combina una suite determinista de automatización de APIs en **Playwright** con capacidades reales de IA (generación estructurada de casos desde OpenAPI, triage de fallos, validación semántica *LLM-as-judge*, flujo *human-in-the-loop* de promoción de casos, agente con tool calling, RAG básico y evals con bugs sembrados).

---

## Principios de diseño

1. **Veredicto determinista:** la IA genera casos, propone y explica fallos, pero **no decide** si un test de regresión pasa o falla. Los asserts de status y contrato (Zod) corren en Playwright sin IA (única excepción acotada: `judge()` para validaciones semánticas explícitas).
2. **Human-in-the-loop:** los casos que propone la IA van a `.data/` (ignorado por git). Solo los revisados y aprobados con `npm run qa:promote` pasan a `tests/api/generated/` y se ejecutan en Playwright como regresión permanente.
3. **Salidas estructuradas y validadas:** toda respuesta del LLM que se consume como datos pasa por `generateObject()` + schema Zod con autocorrección automática.
4. **Agnóstico del proveedor:** todo el proyecto depende de la interfaz `LLMClient` (`src/llm/types.ts`). Cambiar de Gemini a otro proveedor requiere únicamente un nuevo adapter en `src/llm/`.
5. **Tests unitarios solo para código de IA:** la automatización de APIs vive en **Playwright** (`tests/api/*.spec.ts`). Vitest (`tests/unit/*.test.ts`, sin red y con LLM falso) se reserva exclusivamente para probar el código interno de AI Engineering (loop del agente, registry de tools, simulador de evals).

---

## Estructura del proyecto

```text
src/
  config/env.ts            Variables de entorno validadas con Zod
  llm/
    types.ts               Interfaz LLMClient (agnóstica del proveedor)
    gemini.ts              Adapter de Gemini (chat, tools, embeddings, thought signatures)
    retry.ts               Reintentos con backoff exponencial y jitter (429/5xx)
    structured.ts          generateObject(): salida JSON validada con Zod y autocorrección
  tools/
    registry.ts            Registro de tools con validación Zod
    builtin.ts             Tools de ejemplo (calculator, current_time)
  agents/agent.ts          Loop ReAct de agente con tool calling y límite de pasos
  rag/vector-store.ts      Chunking + búsqueda por similitud coseno en memoria
  qa/
    api-client.ts          Cliente HTTP liviano para scripts CLI (qa:ai, qa:promote, eval:qa)
    schemas.ts             Contratos Zod (PostSchema) y schemas de casos, triage y juez
    generate-cases.ts      Generación de casos de prueba desde una spec OpenAPI
    run-cases.ts           Ejecución determinista de casos generados
    triage.ts              Triage de fallos (api_bug / bad_expectation / flaky_or_env) + judge()
    run.ts                 Pipeline CLI: OpenAPI → generar → ejecutar → triage → reporte
    promote.ts             Flujo interactivo para aprobar casos a tests/api/generated/
    evals/
      mock-api.ts          API local con 6 bugs sembrables (verdad conocida)
      run.ts               Eval cuantitativo: falsos positivos, detección y precisión de triage
  index.ts                 CLI de entrada del agente

tests/
  api/                     Suite automatizada de APIs en Playwright (@playwright/test)
    posts.spec.ts          Tests deterministas CRUD + contrato Zod + latencia
    generated.spec.ts      Ejecuta en Playwright cada caso aprobado de tests/api/generated/
    semantic.spec.ts       Validación semántica con LLM-as-judge (se omite sin API key)
    generated/*.json       Casos generados por IA y aprobados por revisión humana
  unit/                    Tests unitarios (Vitest, sin red) solo para código de AI Engineering
    agent.test.ts          Loop del agente, validación de tools y similitud coseno
    mock-api.test.ts       Verifica que la API simulada y cada bug sembrado funcionan

qa/specs/                  Especificaciones OpenAPI bajo prueba
examples/                  Experimentos sueltos (ej. demo de RAG)
plans/templates/           Plantillas PLAN.md y PROGRESS.md (los planes activos son locales)
.agents/                   Roles de agentes y skills de desarrollo para asistentes de IA
AGENTS.md                  Reglas del repositorio
playwright.config.ts       Configuración de Playwright (proyecto dedicado `api`, sin navegadores)
```

---

## Requisitos e instalación

- **Node.js ≥ 20** (recomendado ≥ 20.19 o ≥ 22.9 para `--env-file-if-exists`)
- Una API key gratuita de Gemini en [Google AI Studio](https://aistudio.google.com/apikey) (solo necesaria para los comandos con IA; `npm run verify` y los tests deterministas de API funcionan sin key)

```bash
git clone https://github.com/carlos-2790/ai-engineer-lab.git
cd ai-engineer-lab
npm install
cp .env.example .env    # En PowerShell: Copy-Item .env.example .env
```

Edita `.env` y agrega tu `GEMINI_API_KEY`:

```env
GEMINI_API_KEY=tu_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
EMBEDDING_MODEL=gemini-embedding-001
```

> No hace falta instalar navegadores de Playwright (`npx playwright install`): el proyecto usa únicamente `APIRequestContext` (`request`) para pruebas de API.

---

## Comandos principales

| Comando | Qué hace | ¿Usa IA? |
|---|---|---|
| `npm run verify` | Typecheck (`tsc --noEmit`) + tests unitarios de código IA (`tests/unit`) | No |
| `npm run test:api` | Ejecuta toda la suite de APIs en **Playwright** (`posts`, `generated`, `semantic`) | Solo `semantic.spec.ts` (se omite si no hay key) |
| `npm run test:api:report` | Abre el reporte HTML de Playwright de la última corrida | No |
| `npm run qa:ai` | Pipeline IA: lee OpenAPI → genera casos → ejecuta → triage → `.data/qa-report.md` | Sí |
| `npm run qa:promote` | Revisa caso por caso `.data/qa-cases.json` y promueve los aprobados a `tests/api/generated/` | No |
| `npm run eval:qa` | Mide calidad de la IA contra la API simulada con 6 bugs sembrados (`.data/eval-report.md`) | Sí |
| `npm start -- "<pregunta>"` | Ejecuta el agente CLI con tool calling (`calculator`, `current_time`) | Sí |
| `npm run example -- examples/rag-demo.ts` | Ejecuta el demo de embeddings y búsqueda vectorial en memoria | Sí |

---

## Flujo de QA Automation con IA

```text
1. Explorar    npm run qa:ai          → genera casos en .data/qa-cases.json y reporte en .data/qa-report.md
2. Revisar     npm run qa:promote     → apruebas caso por caso (a: aprobar, f: ajustar status, s: saltar)
3. Regresión   npm run test:api       → Playwright ejecuta tests manuales + casos aprobados (determinista)
4. Medir IA    npm run eval:qa        → compara cambios de prompt o modelo con métricas reales
```

Para probar **otra API**, guarda su spec OpenAPI en `qa/specs/<mi-api>.openapi.json` y ejecuta:

```powershell
# PowerShell
$env:API_BASE_URL = "https://mi-api-staging.ejemplo.com"
npm run qa:ai -- qa/specs/mi-api.openapi.json
```

---

## Evals de calidad de la IA (`npm run eval:qa`)

Antes de cambiar un prompt o un modelo, `npm run eval:qa` levanta una API local controlada (`src/qa/evals/mock-api.ts`) con 6 bugs activables de a uno y mide:

- **Falsos positivos:** casos que fallan contra la API sana.
- **Tasa de detección:** porcentaje de bugs sembrados atrapados por al menos un caso nuevo.
- **Precisión del triage:** si clasifica los fallos reales como `api_bug` y los falsos positivos como `bad_expectation`.

En CI se puede exigir un umbral mínimo:

```bash
npm run eval:qa -- --min-detection=0.8
```

---

## Flujo de trabajo con agentes (`.agents/` y `AGENTS.md`)

El repositorio incluye reglas y skills pensadas para trabajar con asistentes de IA de forma ordenada y verificable:

- **`AGENTS.md`:** convenciones del repo, gates y límites de cada rol.
- **`.agents/agents/`:** roles separados (`orchestrator`, `implementer`, `mechanic`, `reviewer` con contexto limpio).
- **`.agents/skills/`:** procedimientos reutilizables (`plan-checkpoints`, `checkpoint-commit`, `independent-review`, `project-status`, `add-api-under-test`, `add-agent-tool`, `tune-ai-qa`, `review-generated-cases`).
- **`plans/templates/`:** plantillas de `PLAN.md` y `PROGRESS.md` para dividir tareas grandes en checkpoints atómicos y revertibles (`plans/active/` y `plans/archive/` permanecen locales en `.gitignore`).

---

## Roadmap

- [x] Adapter `LLMClient` + reintentos con backoff + salida estructurada con Zod
- [x] Loop de agente con tool calling + demo de RAG en memoria
- [x] Suite automatizada de APIs en Playwright + contratos Zod + juez LLM
- [x] Pipeline IA (`qa:ai`) + flujo *human-in-the-loop* (`qa:promote`)
- [x] Evals con API simulada y bugs sembrados (`eval:qa`)
- [ ] Agente explorador de APIs (detectar bugs de lógica como `filter-ignored`)
- [ ] Observabilidad (tracing, tokens y latencia) y pipeline CI en GitHub Actions
