# plans/

Planes de tareas grandes divididas en checkpoints revertibles.

```
plans/
  templates/              PLAN.template.md, PROGRESS.template.md (en git)
  active/<slug>/          PLAN.md + PROGRESS.md del trabajo en curso (solo local, en .gitignore)
  archive/<fecha>-<slug>/ planes terminados o abandonados (solo local, en .gitignore)
```

- Crear un plan: skill `plan-checkpoints`.
- Cerrar un checkpoint (verify → review → commit → push → progreso): skill `checkpoint-commit`.
- Ver dónde estamos: skill `project-status`.
