# PLAN — Migrar tests de API a Playwright y acotar tests unitarios a código de IA

<!-- Creado por: orchestrator. No editar el alcance sin registrar el cambio en "Cambios al plan". -->

| Campo | Valor |
|---|---|
| Slug | `playwright-api-and-rules` |
| Rama | `plan/playwright-api-and-rules` |
| Creado | 2026-12-04 |
| Estado | draft |
| Base | `f2bfb59` |

## 1. Objetivo
Migrar la suite automatizada de APIs (`tests/api/`) de Vitest + `fetch` a **Playwright (`@playwright/test`)** con `APIRequestContext`, y dejar explícito en reglas, agentes y skills que los tests unitarios (Vitest) aplican **únicamente** al código interno de AI Engineering/framework, nunca a la API bajo prueba.

## 2. Contexto y análisis
- Hoy `tests/api/` (`posts.test.ts`, `generated.test.ts`, `semantic.test.ts`) corre con Vitest y `src/qa/api-client.ts` (`fetch`).
- En QA Automation profesional, Playwright (`@playwright/test`) ofrece `APIRequestContext` (`request`), fixtures reutilizables, trazas, tags y reporte HTML nativo sin necesidad de levantar navegadores para tests de API.
- `tests/unit/` (`agent.test.ts`, `mock-api.test.ts`) testea la lógica interna de AI Engineering (loop de agente, validación de tools, simulador de bugs para evals). Eso sí debe seguir en Vitest, sin red.
- `AGENTS.md`, `implementer.md`, `reviewer.md` y varias skills aún describen `tests/api` con Vitest y no delimitan cuándo corresponde un test unitario.

## 3. Alcance
**Incluye:**
- Instalar `@playwright/test` (sin descargar binarios de navegador) y crear `playwright.config.ts` con proyecto `api`.
- Migrar `posts`, `generated` y `semantic` en `tests/api/` a `.spec.ts` usando `@playwright/test` y `request`.
- Actualizar scripts en `package.json` (`test:api`, `test:api:report`) y `.gitignore` (`playwright-report`, `test-results`, `plans/active/`, `plans/archive/`).
- Actualizar `AGENTS.md`, agentes, skills (`plan-checkpoints`, `checkpoint-commit`, etc.), `PROGRESS.template.md` y `README.md` con las tres reglas: Playwright para API automation, Vitest unitario solo para código de AI Engineering, y `PLAN.md`/`PROGRESS.md` locales (ignorados por git).

**No incluye (explícitamente fuera):**
- Tests E2E de navegador ni descarga de binarios de Chromium/Firefox/WebKit.
- Reescribir el runner CLI (`src/qa/run-cases.ts`, `qa:ai`, `qa:promote`, `eval:qa`), que sigue usando `fetch` para mantenerse liviano fuera del runner de Playwright.
- Agente explorador de APIs (queda para el siguiente plan).

## 4. Decisiones de diseño
| Decisión | Alternativas descartadas | Motivo |
|---|---|---|
| Proyecto Playwright dedicado `api` sin navegadores | Instalar Chromium completo | Para API automation no se necesita navegador; instalación y CI son rápidos. |
| Mantener Vitest solo para `tests/unit/` (código de AI Engineering) | Migrar unit tests a Playwright o eliminarlos | Vitest es instantáneo (<1s) para probar el loop del agente, schemas y el mock de evals con LLM falso. |
| `generated.spec.ts` ejecuta los JSON aprobados con `request.fetch()` | Reutilizar `runCase()` con `fetch` dentro de Playwright | Usar `request` de Playwright registra cada llamada en el reporte/trace de Playwright y respeta `baseURL` y headers del config. |

## 5. Riesgos
| Riesgo | Mitigación |
|---|---|
| `playwright test` no carga `.env` automáticamente en Node | Ejecutar `test:api` con `node --env-file=.env ./node_modules/@playwright/test/cli.js test --project=api`. |
| Conflicto de nombres entre Vitest y Playwright | Vitest solo mira `tests/unit` (`*.test.ts`); Playwright solo mira `tests/api` (`*.spec.ts`). |
| `tsconfig.json` no incluye `playwright.config.ts` | Agregar `playwright.config.ts` al `include` de `tsconfig.json` para que `npm run typecheck` lo valide. |

## 6. Checkpoints

### CP-01 — Configurar Playwright para API testing e ignorar planes locales
- **Rol:** implementer
- **Review:** optional
- **Depende de:** —
- **Cambios:** `package.json`, `package-lock.json`, `playwright.config.ts`, `tsconfig.json`, `.gitignore`, eliminar `plans/active/.gitkeep` y `plans/archive/.gitkeep`.
- **Criterios de aceptación (verificables):**
  - [ ] `@playwright/test` instalado en `devDependencies`.
  - [ ] `playwright.config.ts` define proyecto `api` con `testDir: "./tests/api"`, `baseURL` desde `API_BASE_URL` (default JSONPlaceholder) y reporte HTML.
  - [ ] `playwright-report/`, `test-results/`, `plans/active/` y `plans/archive/` están en `.gitignore` y `git status` no muestra ningún `PLAN.md` ni `PROGRESS.md`.
  - [ ] `npm run verify` en verde.
- **Verificación extra:** `npx playwright --version` devuelve la versión instalada sin error.
- **Revert seguro:** sí.

### CP-02 — Migrar tests de API a Playwright
- **Rol:** implementer
- **Review:** required
- **Depende de:** CP-01
- **Cambios:** `tests/api/posts.spec.ts`, `tests/api/generated.spec.ts`, `tests/api/semantic.spec.ts` (reemplazando los `.test.ts`), `package.json`.
- **Criterios de aceptación (verificables):**
  - [ ] Los 6 tests de contrato/CRUD en `tests/api/posts.spec.ts` usan `{ request }` y schemas Zod (`PostSchema`, `PostListSchema`).
  - [ ] `tests/api/generated.spec.ts` ejecuta los 9 JSON aprobados de `tests/api/generated/` usando `request.fetch()` con asserts deterministas de status y `expectedFields`.
  - [ ] `tests/api/semantic.spec.ts` usa `test.skip(!process.env.GEMINI_API_KEY, ...)` y `{ request }`.
  - [ ] Eliminados los archivos `.test.ts` de `tests/api/`.
  - [ ] `npm run test:api` ejecuta Playwright y pasan los 16 tests.
  - [ ] `npm run verify` en verde.
- **Verificación extra:** `npm run test:api` → 16 passed en Playwright.
- **Revert seguro:** sí (si se revierte CP-01, revertir CP-02 primero).

### CP-03 — Actualizar reglas, agentes, skills y README
- **Rol:** implementer
- **Review:** required
- **Depende de:** CP-02
- **Cambios:** `AGENTS.md`, `.agents/agents/implementer.md`, `.agents/agents/reviewer.md`, `.agents/skills/add-api-under-test/SKILL.md`, `.agents/skills/independent-review/SKILL.md`, `.agents/skills/review-generated-cases/SKILL.md`, `.agents/skills/plan-checkpoints/SKILL.md`, `.agents/skills/checkpoint-commit/SKILL.md`, `plans/templates/PROGRESS.template.md`, `README.md`.
- **Criterios de aceptación (verificables):**
  - [ ] `AGENTS.md` establece explícitamente: (1) `tests/unit` (Vitest) solo para código interno de AI Engineering/framework, nunca para APIs bajo prueba; (2) `tests/api` (`*.spec.ts`) usa `@playwright/test` (`request`); (3) `plans/active/` y `plans/archive/` son locales (en `.gitignore`) y no se commitean.
  - [ ] `plan-checkpoints`, `checkpoint-commit` y `PROGRESS.template.md` actualizan `PLAN.md` y `PROGRESS.md` solo en local, sin commits `docs(plan)` ni `chore(progress)`.
  - [ ] `implementer.md`, `reviewer.md` y las skills reflejan las reglas sin referencias obsoletas a Vitest en `tests/api`.
  - [ ] `README.md` documenta `npm run test:api` (Playwright) y `npm run test:api:report`.
  - [ ] `npm run verify` en verde.
- **Verificación extra:** búsqueda de `tests/api/.*\.test\.ts` en `.agents/` y `AGENTS.md` devuelve 0 coincidencias.
- **Revert seguro:** sí.

## 7. Definición de terminado
- [ ] Todos los checkpoints `done` en PROGRESS.md
- [ ] Review final independiente: APPROVE
- [ ] `npm run verify` y `npm run test:api` en verde
- [ ] Rama mergeada y plan archivado en `plans/archive/`

## 8. Cambios al plan
| Fecha | Cambio | Motivo | Aprobado por |
|---|---|---|---|
