---
name: review-generated-cases
description: >-
  Ayuda a revisar casos de prueba generados por IA (.data/qa-cases.json y
  .data/qa-report.md) y a decidir cuáles promover a tests permanentes, cuáles corregir
  y cuáles son posibles bugs. Usar cuando el usuario dice "revisa el reporte", "qué
  casos apruebo" o tras correr `npm run qa:ai`.
---

# Revisar casos generados por IA

La decisión final es del humano (human-in-the-loop). Tu trabajo es dejarla fácil y justificada.

## Pasos
1. Lee `.data/qa-report.md`, `.data/qa-cases.json` y la spec usada en `qa/specs/`.
2. Lista los casos ya aprobados en `tests/api/generated/` y detecta **duplicados semánticos** (mismo método + path + forma de body), aunque el nombre difiera.
3. Clasifica cada caso nuevo:
   | Clase | Criterio | Acción en `qa:promote` |
   |---|---|---|
   | Aprobar | Pasa y aporta cobertura nueva | `a` |
   | Posible bug | Falla y la spec respalda la expectativa | `a` (queda rojo documentando el bug) + abrir issue |
   | Expectativa errónea | Falla y la spec no respalda la expectativa | `f` (fijar al status real) solo si el comportamiento real es aceptable; si no, `s` |
   | Descartar | Duplicado, trivial o no determinista | `s` |
4. Contrasta con el triage de la IA: si discrepas, dilo y cita la línea de la spec. El triage es una opinión, no la verdad.
5. Presenta una tabla `caso → clase → motivo (cita de spec)` y pide confirmación al usuario.
6. Con la confirmación, el usuario ejecuta `npm run qa:promote` (interactivo). No promuevas casos sin aprobación explícita.

## Validación
- `npm run test:api`: los aprobados pasan, salvo los marcados como "posible bug", que deben fallar con un mensaje claro.
- Sin duplicados nuevos en `tests/api/generated/`.
