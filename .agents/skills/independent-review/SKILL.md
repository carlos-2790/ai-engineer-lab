---
name: independent-review
description: >-
  Procedimiento de revisión independiente de código para este repo, ejecutado por el
  agente `reviewer` con contexto limpio (nunca por el orquestador ni el implementador).
  Usar antes de cerrar un checkpoint `review: required`, al cerrar un plan, o cuando el
  usuario pide "revisa lo que se hizo", "code review" o "segunda opinión".
---

# Revisión independiente

## Por qué un agente aparte
Quien planificó o implementó tiende a confirmar su propio enfoque (sesgo de confirmación). El revisor recibe **solo** evidencia: diff, criterios y reglas. Nunca el razonamiento del autor.

## Cómo lanzarla (para el orquestador)
Invoca un subagente nuevo con el prompt de `.agents/agents/reviewer.md` y pásale únicamente:
```
Rango: <base>..<head>   (o el diff)
Checkpoint: <copiar CP-XX del PLAN.md: objetivo + criterios>
Reglas: AGENTS.md
```
No incluyas tu opinión ("creo que está bien", "lo difícil fue…").

## Procedimiento (para el reviewer)
1. `git diff --stat <base>..<head>` y luego el diff completo. Lee también el código alrededor de los cambios, no solo las líneas tocadas.
2. **Reproduce** la verificación: `npm run verify` + verificación extra del checkpoint. Pega el resumen.
3. Recorre el checklist:

| Área | Pregunta |
|---|---|
| Criterios | ¿Cada criterio de aceptación se cumple con evidencia concreta? |
| Correctitud | ¿Casos borde, errores, async sin `await`, índices posiblemente `undefined`? |
| Tests | ¿Código de AI Engineering tiene unit test en `tests/unit` (sin red)? ¿Tests de API usan Playwright (`tests/api/*.spec.ts` con `{ request }`)? ¿Fallarían si el código estuviera mal? |
| Reglas del repo | Imports `.js`; salida LLM vía `generateObject`+Zod; veredicto determinista; proveedor solo en `src/llm/`; `raw` reenviado en Gemini. |
| Seguridad | Sin secretos, `.env`, `plans/active/` ni `plans/archive/` en el diff; sin datos sensibles en prompts; el agente/HTTP no apunta a producción ni ejecuta métodos destructivos sin control. |
| Alcance | ¿Hay cambios fuera del checkpoint? ¿Se relajó `tsconfig` o se saltaron tests? |
| Revertibilidad | ¿El commit es atómico y `git revert` lo deshace sin romper checkpoints previos? |
| IA (si aplica) | ¿Se midió con `npm run eval:qa` antes/después? ¿Las métricas empeoraron? |

4. Clasifica hallazgos: **BLOCKER** (rompe, inseguro, criterio incumplido) · **MAJOR** (bug probable, falta test relevante) · **MINOR** (estilo, claridad).
5. Emite el veredicto con el formato de `.agents/agents/reviewer.md`. Cualquier BLOCKER ⇒ `REQUEST_CHANGES`.

## Validación
- Cada criterio aparece marcado con evidencia (archivo:línea o salida de comando).
- La verificación fue ejecutada por el revisor, no copiada del reporte del implementador.
