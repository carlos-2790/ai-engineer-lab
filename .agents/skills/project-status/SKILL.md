---
name: project-status
description: >-
  Resume en qué punto está el trabajo: plan activo, checkpoint actual, qué se avanzó,
  qué falta y bloqueos, contrastando PROGRESS.md con el estado real de git. Usar cuando
  el usuario pregunta "¿dónde estamos?", "¿qué falta?", "resumen del avance" o al
  retomar trabajo tras una pausa.
---

# Estado del proyecto

## Pasos
1. Lista planes activos: `Get-ChildItem plans/active -Directory`. Si no hay, dilo y muestra los últimos commits.
2. Para cada plan activo, lee `PLAN.md` (objetivo y checkpoints) y `PROGRESS.md`.
3. **Contrasta con git** — PROGRESS.md puede estar desactualizado; git manda:
   ```powershell
   git branch --show-current
   git status --short
   git log --oneline -15
   git log --oneline --grep "cp(<slug>)"
   git status -sb   # adelanto/atraso respecto al remoto (push pendiente)
   ```
   Señala discrepancias: CP marcado ✅ sin commit, commits `cp(...)` no registrados, cambios sin commitear, commits sin push.
4. Responde con este formato (breve):
   ```
   Plan: <slug> — <objetivo en una línea>  (rama plan/<slug>)
   Avance: X/N checkpoints ✅  [██████░░░░]
   Hecho:     CP-01 …, CP-02 … (hashes)
   En curso:  CP-03 … — estado, qué falta
   Pendiente: CP-04 …, CP-05 …
   Bloqueos / decisiones: …
   Discrepancias: … (o "ninguna")
   Siguiente acción recomendada: …
   ```
5. Si hubo discrepancias y el usuario lo aprueba, corrige PROGRESS.md (tarea apta para `mechanic`).
