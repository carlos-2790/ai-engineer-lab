# PLAN — <título de la tarea>

<!-- Creado por: orchestrator (Opus). No editar el alcance sin registrar el cambio en "Cambios al plan". -->

| Campo | Valor |
|---|---|
| Slug | `<kebab-case-corto>` |
| Rama | `plan/<slug>` |
| Creado | YYYY-MM-DD |
| Estado | draft · approved · in_progress · done · abandoned |
| Base | `<hash del commit de partida>` |

## 1. Objetivo
Una o dos frases: qué problema resuelve y para quién.

## 2. Contexto y análisis
- Estado actual relevante (archivos, módulos, limitaciones).
- Evidencia (métricas, errores, resultados de eval) que motiva el cambio.

## 3. Alcance
**Incluye:**
- …

**No incluye (explícitamente fuera):**
- …

## 4. Decisiones de diseño
| Decisión | Alternativas descartadas | Motivo |
|---|---|---|
| … | … | … |

## 5. Riesgos
| Riesgo | Mitigación |
|---|---|
| … | … |

## 6. Checkpoints
Reglas: cada checkpoint deja el repo **verde** (`npm run verify`), es **un solo commit** y se puede revertir solo, sin romper los anteriores. Orden = orden de ejecución. Tamaño objetivo: ≤ ~300 líneas cambiadas.

### CP-01 — <título imperativo>
- **Rol:** implementer · mechanic
- **Review:** required · optional
- **Depende de:** —
- **Cambios:** archivos/módulos que se tocan.
- **Criterios de aceptación (verificables):**
  - [ ] …
  - [ ] `npm run verify` en verde
- **Verificación extra:** comando concreto (p.ej. `npm run eval:qa`) y resultado esperado.
- **Revert seguro:** sí / no (si no, explicar dependencia).

### CP-02 — <título>
- …

## 7. Definición de terminado
- [ ] Todos los checkpoints `done` en PROGRESS.md
- [ ] Review final independiente: APPROVE
- [ ] README/AGENTS.md actualizados si cambió el uso
- [ ] Rama mergeada y plan archivado en `plans/archive/`

## 8. Cambios al plan
| Fecha | Cambio | Motivo | Aprobado por |
|---|---|---|---|
