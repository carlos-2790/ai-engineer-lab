---
name: plan-checkpoints
description: >-
  Crea un PLAN.md y un PROGRESS.md para una tarea grande, dividida en checkpoints
  atómicos y revertibles. Usar cuando el usuario pide una feature, refactor o cambio
  que toca más de ~3 archivos o más de un concepto, o dice "planifica", "arma un plan",
  "divide en pasos/checkpoints".
---

# Plan con checkpoints

## Pasos
1. **Analiza primero.** Lee `AGENTS.md`, el código afectado y los tests. Si la tarea toca la IA de QA, lee `.data/eval-report.md` o corre `npm run eval:qa` para tener línea base.
2. **Elige slug** kebab-case corto (p.ej. `api-explorer-agent`) y crea:
   ```powershell
   $slug = "<slug>"
   New-Item -ItemType Directory -Force "plans/active/$slug" | Out-Null
   Copy-Item plans/templates/PLAN.template.md "plans/active/$slug/PLAN.md"
   Copy-Item plans/templates/PROGRESS.template.md "plans/active/$slug/PROGRESS.md"
   ```
3. **Rellena PLAN.md** (objetivo, contexto con evidencia, alcance in/out, decisiones, riesgos). Anota en `Base` el hash actual: `git rev-parse --short HEAD`.
4. **Diseña los checkpoints** con estas reglas:
   - Cada uno deja `npm run verify` en verde y es **un solo commit**.
   - Revertible solo: un checkpoint posterior puede depender de uno anterior, nunca al revés. Si `CP-03` depende de `CP-02`, revertir `CP-02` exige revertir `CP-03` primero; anótalo en "Revert seguro".
   - Primero la infraestructura/contratos (tipos, schemas, tests), luego el comportamiento, al final docs.
   - Tamaño objetivo ≤ ~300 líneas cambiadas; si es más, divide.
   - Criterios de aceptación **verificables** (comando + resultado esperado), no "funciona bien".
   - Asigna rol (`implementer` o `mechanic`) y `review: required` a todo lo que toque lógica, seguridad o `src/llm/`.
5. **Copia la tabla de checkpoints** a PROGRESS.md (todos ⬜ pending) y rellena el Resumen.
6. **Pide aprobación** al usuario mostrando objetivo + lista de checkpoints. Al aprobar, estado `approved`.
7. **Crea la rama y el commit del plan:**
   ```powershell
   git switch -c "plan/$slug"
   git add "plans/active/$slug"
   git commit -m "docs(plan): $slug"
   git push -u origin "plan/$slug"   # si no hay remoto, omitir y avisar
   ```

## Validación
- Cada checkpoint tiene: rol, review, dependencias, criterios verificables y revert seguro.
- Ningún criterio dice solo "funciona"; todos citan un comando o un archivo.
- PROGRESS.md lista los mismos CP-IDs que PLAN.md.
