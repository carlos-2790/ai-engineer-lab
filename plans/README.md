# plans/

Planes de tareas grandes divididas en checkpoints revertibles.

```
plans/
  templates/              PLAN.template.md, PROGRESS.template.md
  active/<slug>/          PLAN.md + PROGRESS.md del trabajo en curso
  archive/<fecha>-<slug>/ planes terminados o abandonados
```

- Crear un plan: skill `plan-checkpoints`.
- Cerrar un checkpoint (verify → review → commit → push → progreso): skill `checkpoint-commit`.
- Ver dónde estamos: skill `project-status`.
