# PROGRESS — <título de la tarea>

<!--
Log append-only y local (plans/active/ y plans/archive/ están en .gitignore y nunca se suben al repo).
Se actualiza DESPUÉS de cada commit/push. Si un checkpoint se revierte, se agrega una entrada nueva.
-->

**Plan:** [PLAN.md](./PLAN.md) · **Rama:** `plan/<slug>` · **Base:** `<hash>`

## Resumen (actualizar en cada checkpoint)
- **Dónde estamos:** CP-0X — <título> (estado)
- **Avanzado:** X/N checkpoints done
- **Qué sigue:** CP-0Y — <título>
- **Bloqueos / decisiones pendientes:** ninguno · <descripción + a quién>

## Checkpoints
| CP | Título | Estado | Commit | Push | Review | Fecha |
|---|---|---|---|---|---|---|
| CP-01 | … | ⬜ pending | — | — | — | — |
| CP-02 | … | ⬜ pending | — | — | — | — |

Estados: ⬜ pending · 🔄 in_progress · 🔍 in_review · ✅ done · ⏪ reverted · ⛔ blocked

## Log
<!-- Una entrada por evento (checkpoint cerrado, revert, cambio de plan, bloqueo). Más reciente arriba. -->

### YYYY-MM-DD — CP-01 ✅ `<hash corto>`
- **Qué se hizo:** …
- **Verificación:** `npm run verify` ✅ · extra: …
- **Review:** APPROVE (reviewer) · hallazgos menores: …
- **Revert:** `git revert <hash>`
- **Notas para el siguiente:** …
