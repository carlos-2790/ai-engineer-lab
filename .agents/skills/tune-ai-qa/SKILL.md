---
name: tune-ai-qa
description: >-
  Mejora la IA de QA (prompts de generación/triage, modelo, temperatura, runner) de forma
  medida: línea base con `npm run eval:qa`, un cambio a la vez, comparación con varias
  corridas. Usar cuando el usuario pide "mejora el prompt", "cambia el modelo",
  "detecta más bugs" o "reduce falsos positivos".
---

# Ajustar la IA de QA con evals

Regla de oro: **sin número antes y después, no hay mejora.** El modelo no es determinista: compara promedios de varias corridas, nunca una sola.

## Pasos
1. **Línea base** (≥ 3 corridas):
   ```powershell
   1..3 | ForEach-Object { npm run eval:qa; Copy-Item .data/eval-report.md ".data/eval-base-$_.md" }
   ```
   Anota por corrida: falsos positivos, detección, precisión de triage.
2. **Hipótesis**: un único cambio con motivo concreto (p.ej. "el bug `filter-ignored` no se detecta porque el runner solo compara status").
3. **Aplica el cambio**. Ubicaciones típicas:
   - prompt de generación: `src/qa/generate-cases.ts` (`SYSTEM`);
   - prompt de triage: `src/qa/triage.ts` (`TRIAGE_SYSTEM`);
   - capacidad del runner/assert: `src/qa/schemas.ts` (`TestCaseSchema`) + `src/qa/run-cases.ts`;
   - modelo: `GEMINI_MODEL` en `.env`.
4. **Re-mide** con las mismas ≥ 3 corridas.
5. **Decide** con una tabla:
   | Métrica | Base (prom.) | Nuevo (prom.) | Δ |
   |---|---|---|---|
   Acepta solo si mejora la métrica objetivo **sin empeorar** las otras más allá del ruido observado entre corridas.
6. Si cambias la API simulada o los bugs (`src/qa/evals/mock-api.ts`), actualiza `tests/unit/mock-api.test.ts`: cada bug debe seguir siendo verificable sin IA.
7. Registra resultados en la entrada de PROGRESS.md del checkpoint (o en el commit si no hay plan).

## Validación
- `npm run verify` en verde.
- La tabla antes/después está en PROGRESS.md o en el mensaje del commit.
- Opcional en CI: `npm run eval:qa -- --min-detection=<umbral>`.
