---
name: checkpoint-commit
description: >-
  Cierra un checkpoint de un plan activo: verifica, obtiene review independiente,
  hace un commit atómico con convención `cp(<slug>): CP-XX`, hace push y registra el
  hash en PROGRESS.md. También describe cómo revertir un checkpoint. Usar cuando se
  termina un checkpoint, o el usuario dice "commitea el checkpoint", "cierra CP-XX"
  o "revierte CP-XX".
---

# Cerrar (o revertir) un checkpoint

## Cerrar CP-XX
1. **Gate de calidad** — debe pasar, sin excepciones:
   ```powershell
   npm run verify
   ```
   Corre también la "Verificación extra" del checkpoint si existe.
2. **Alcance** — `git status` y `git diff --stat`: solo archivos del checkpoint. Nada de `.env`, `.data/`, `node_modules/`.
3. **Review** — si el checkpoint es `review: required`, lanza el agente `reviewer` (skill `independent-review`) con contexto limpio: diff + criterios + AGENTS.md. Solo continúa con `APPROVE`. Con `REQUEST_CHANGES`, vuelve al implementer.
4. **Commit atómico** (un checkpoint = un commit):
   ```powershell
   git add <archivos del checkpoint>
   git commit -m "cp(<slug>): CP-XX <título imperativo>" -m "<qué y por qué en 1-3 líneas>" -m "Plan: plans/active/<slug>/PLAN.md"
   git push
   $hash = git rev-parse --short HEAD
   ```
   Si no hay remoto (`git remote` vacío): no falles; anota `Push: ⏳ sin remoto` y avisa al usuario.
5. **Registrar progreso** (commit separado, append-only — nunca se revierte):
   - Fila del CP en la tabla: `✅ done`, commit `$hash`, push ✅, review APPROVE, fecha.
   - Entrada nueva arriba en "Log" con qué se hizo, verificación, review y `git revert $hash`.
   - Actualiza "Resumen" (dónde estamos / avanzado / qué sigue / bloqueos).
   ```powershell
   git add plans/active/<slug>/PROGRESS.md
   git commit -m "chore(progress): <slug> CP-XX done $hash"
   git push
   ```
   Esta edición mecánica puede delegarse al agente `mechanic`.

## Revertir CP-XX
Usa `git revert` (seguro con historial pusheado). **Nunca** `git reset --hard` ni `push --force` en ramas compartidas.
1. Localiza el commit: tabla de PROGRESS.md o `git log --oneline --grep "CP-XX"`.
2. Si checkpoints posteriores dependen de él, revierte primero esos, del más nuevo al más viejo.
3. ```powershell
   git revert --no-edit <hash>
   npm run verify
   git push
   ```
4. Registra en PROGRESS.md: estado `⏪ reverted`, entrada en Log con motivo y hash del revert; commit `chore(progress): <slug> CP-XX reverted`.

## Cierre del plan
Cuando todos los CP estén ✅: review final independiente del rango `Base..HEAD`, actualizar docs, merge de `plan/<slug>`, y mover la carpeta a `plans/archive/<YYYY-MM-DD>-<slug>/`.
