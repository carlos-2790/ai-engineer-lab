---
name: add-api-under-test
description: >-
  Incorpora una nueva API al framework de QA con IA: spec OpenAPI, schemas Zod de
  contrato, tests de API deterministas y primera corrida del pipeline de IA. Usar cuando
  el usuario quiere "probar otra API", "agregar un endpoint/servicio" o "apuntar el
  framework a mi API".
---

# Agregar una API bajo prueba

## Pasos
1. **Confirma el entorno.** Pide la base URL de un entorno de pruebas (nunca producción) y si requiere auth. Los tokens van a `.env` (p.ej. `API_TOKEN`), nunca al código ni al prompt.
2. **Spec** en `qa/specs/<api>.openapi.json`. Si el usuario no tiene spec, constrúyela a partir de la documentación con los status de error explícitos (400/401/404...): la IA genera mejores casos cuanto más precisa es la spec.
3. **Contrato** en `src/qa/schemas.ts` (o `src/qa/schemas/<api>.ts` si crece): un schema Zod por recurso, como `PostSchema`.
4. **Tests deterministas en Playwright** en `tests/api/<api>.spec.ts` copiando el patrón de `tests/api/posts.spec.ts` (`@playwright/test` con `{ request }` y schemas Zod): happy path + contrato, 404, validación, tiempo de respuesta. No escribas tests unitarios para endpoints de la API.
5. **Auth** (si aplica): extiende `src/qa/api-client.ts` para leer el header desde env; no hardcodees.
6. **Pipeline IA:**
   ```powershell
   $env:API_BASE_URL = "<base-url>"; npm run qa:ai -- qa/specs/<api>.openapi.json
   ```
   Revisa `.data/qa-report.md` y luego aprueba casos con `npm run qa:promote` (skill `review-generated-cases`).

## Validación
- `npm run verify` y `npm run test:api` en verde.
- Los tests nuevos fallan si cambias un campo del schema (prueba rápida: rompe el schema y confirma que falla).
- Ningún secreto en `git diff`.
