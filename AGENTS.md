# AGENTS.md — AI Engineer Lab

Reglas siempre activas para cualquier agente que trabaje en este repo.

## Proyecto
Laboratorio de AI Engineering aplicado a QA Automation de APIs, en TypeScript (Node ≥ 20, ESM).
- `src/llm/` adapter de LLM agnóstico (`LLMClient`); implementación Gemini.
- `src/tools/`, `src/agents/` tool calling y loop de agente.
- `src/qa/` generación de casos con IA, runner determinista, triage, promoción.
- `src/qa/evals/` API simulada con bugs sembrados y eval de calidad de la IA.
- `tests/unit` (sin red), `tests/api` (red; `generated/` = casos aprobados por humanos).

## Comandos
| Para | Comando |
|---|---|
| Gate obligatorio antes de cada commit | `npm run verify` (typecheck + unit) |
| Tests de API (red + juez LLM si hay key) | `npm run test:api` |
| Generar casos con IA + triage | `npm run qa:ai` |
| Aprobar casos generados | `npm run qa:promote` |
| Medir calidad de la IA | `npm run eval:qa` |

Entorno: Windows + PowerShell 5.1. No uses `&&` en la terminal (sí dentro de scripts npm); usa `;`.

## Reglas de código
- Imports relativos con extensión `.js` (NodeNext). `strict` y `noUncheckedIndexedAccess` activos: no los relajes.
- Toda salida de LLM que se consuma como datos pasa por `generateObject` + schema Zod. Nunca `JSON.parse` directo de texto del modelo.
- **El veredicto pass/fail es determinista.** La IA genera, propone y explica; no decide si un test pasa (excepción acotada: `judge()` con criterio explícito).
- No agregues dependencias al proveedor fuera de `src/llm/`. El resto del código depende de `LLMClient`.
- Gemini: reenvía `raw` del mensaje del modelo (thought signatures). Modelo por defecto: `GEMINI_MODEL` en `.env`.
- Tests unitarios usan un LLM falso; nada de red en `tests/unit`.
- Nunca leas, imprimas ni subas `.env`. No envíes secretos ni datos personales en prompts.

## Flujo de trabajo multiagente
Roles definidos en `.agents/agents/`:

| Rol | Modelo | Hace | No hace |
|---|---|---|---|
| `orchestrator` | Opus | Analiza, crea `PLAN.md`, divide en checkpoints, delega, integra | Implementar código no trivial; revisar su propio plan |
| `implementer` | Sonnet | Implementa un checkpoint completo con tests | Cambiar el alcance del plan |
| `mechanic` | Haiku | Tareas mecánicas chicas (renombrar, formatear, actualizar imports, boilerplate) | Decisiones de diseño |
| `reviewer` | Sonnet/Opus, **contexto limpio** | Revisión independiente contra criterios de aceptación | Ver el razonamiento del orquestador; corregir código |

Reglas:
- Tarea grande (> ~3 archivos o > 1 concepto) ⇒ skill `plan-checkpoints` antes de tocar código.
- Cada checkpoint = **1 commit atómico revertible** ⇒ skill `checkpoint-commit`.
- Ningún checkpoint se cierra sin `npm run verify` en verde y, si está marcado `review: required`, veredicto `APPROVE` del `reviewer` (skill `independent-review`).
- "¿Dónde estamos?" ⇒ skill `project-status`.
- Escala hacia arriba si el rol no alcanza: mechanic → implementer → orchestrator. Nunca hacia abajo silenciosamente.
