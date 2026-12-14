# Revisión adversarial — H-04 (Acceso, organizaciones y roles)

> Generado por el subagente `revisor-test`. Es un reporte para decidir, no cambios aplicados. Complementado con una segunda pasada adversarial el 2026-12-13.

Alcance: C1 y C2 quedan fuera de esta revisión (cubiertos por pgTAP preexistente, correctamente señalado así en la spec). C4 es un criterio añadido en la spec, declarado explícitamente como "nuevo, no está en el backlog" — no es una reinterpretación oculta.

## C3 · Credenciales con formato inválido → `CredencialesInvalidasError`, sin llegar a Auth
- Cobertura real: 6 tests ejercitan la función real (no mocks), con `toThrow(CredencialesInvalidasError)` — verifican tipo de excepción, no solo "no explota".
- **DUDOSO** — Regla 4 (sin fuga de datos sensibles) solo se prueba para la contraseña; no hay test análogo para el email. Hoy pasa porque el mensaje es estático, pero nada detectaría que alguien interpole el email en el futuro.
- **DUDOSO** — Sin test de boundary exacto del mínimo de contraseña (7 vs 8 caracteres); el caso actual (5 caracteres) no distingue un `min(8)` real de un `min(6)` mal configurado.
- **MENOR** — Falta test simétrico de "falta el campo password por completo" (ya existe el de "falta email").
- **MENOR** — Falta test con `datos` siendo `null`/`undefined`/un primitivo no-objeto.
- **MENOR** — La invariante "no se llega a invocar a Supabase Auth" no tiene ninguna aserción activa (mock/spy); hoy se sostiene solo porque el archivo no importa nada de `lib/supabase/*`.

## C4 · `puedeAdministrar(rol)` → `true` solo para duena/admin
- Cobertura completa del dominio: 4 tests, uno por cada valor del enum. Mutación mental sin huecos (agregar un rol, invertir el booleano, u olvidar un rol del set: todos detectados).
- **DUDOSO** — Sin test con un valor fuera del enum declarado (ej. `"superadmin"` forzado por cast). Como `puedeAdministrar` no llama a `RolMiembro.parse()` internamente, el enum de Zod no protege nada ahí; `.includes()` es fail-safe (da `false`), pero no está verificado explícitamente.

## Segunda pasada adversarial (2026-12-13)

Revisión complementaria frente a la versión actual de `specs/H-04.md`, `specs/H-01.md`, `supabase/tests/00_multitenant_rls.test.sql`, `lib/acceso/sesion.ts` y `tests/acceso/sesion.test.ts`:

- **Coincidencias confirmadas:** se confirman todos los hallazgos unitarios de la primera pasada sobre `validarCredenciales` (boundary 7 vs 8 caracteres, no-fuga de email, falta `password`, `datos` `null`/`undefined`) y sobre `puedeAdministrar` (cobertura de los 4 roles del enum y falta de caso fuera del enum).
- **C1 NO está cubierto por el pgTAP preexistente — CRÍTICO (contradice la conclusión "Ningún hallazgo es CRÍTICO"):** la primera pasada dejó fuera C1 asumiendo cobertura en el pgTAP existente. Sin embargo, `specs/H-04.md:12-19` exige específicamente la prueba pgTAP `"aisla_paquetes_entre_organizaciones"` sobre `paquetes` (y Regla 1 menciona `paquetes` y `ordenes`). En el repositorio actual, `supabase/tests/00_multitenant_rls.test.sql` solo cubre `organizaciones` y `miembros` — no existen ni las migraciones de `paquetes`/`ordenes` ni la prueba `aisla_paquetes_entre_organizaciones` (ni se ha endurecido aún la política RLS abierta de H-03 sobre `ordenes`).
- **Contradicción de arquitectura entre `specs/H-04.md` y `specs/H-01.md` — CRÍTICO (de spec):** `specs/H-01.md` Regla 2 establece que el catálogo (`public.paquetes`) es público y global (sin `organizacion_id` ni RLS multi-tenant), mientras que `specs/H-04.md` Regla 1 y C1 modelan `paquetes` como dato aislado por organización (*"un paquete creado en Bodega Pacífico"*). Debe resolverse antes de implementar las migraciones.
- **Desfase de nomenclatura entre `revision-H-04.md` / `sesion.test.ts` y `specs/H-04.md` — DUDOSO:** la primera pasada y las etiquetas de `lib/acceso/sesion.ts` / `tests/acceso/sesion.test.ts` referencian **C4** y **Regla 4**, pero la versión vigente de `specs/H-04.md` solo tiene **Reglas 1–3** y **C1–C3** (en la spec actual, `puedeAdministrar` corresponde a **C2**).
- **Huecos menores no reportados:**
  1. **Test de no-fuga de contraseña (`tests/acceso/sesion.test.ts:34-42`) — MENOR:** falla por `email: "no-es-email"` con una contraseña válida (`"secreta-no-debe-aparecer"`), no cuando el fallo proviene de la propia contraseña (ej. contraseña corta de 6 caracteres).
  2. **Autenticación real contra Supabase Auth (C3 del backlog) — DUDOSO (documentado como fuera de alcance):** `validarCredenciales` solo verifica formato; el rechazo real por contraseña incorrecta contra Auth sigue pendiente de integración/E2E.

## Resumen para decidir

| Hallazgo | Severidad | Acción sugerida |
|---|---|---|
| C1 (`aisla_paquetes_entre_organizaciones` y RLS multi-tenant sobre `ordenes`/`paquetes`) inexistente en pgTAP | CRÍTICO | Definir si el aislamiento aplica a `ordenes` (coherente con H-01/H-03) o también a `paquetes`, crear migraciones y su prueba pgTAP |
| Contradicción entre `specs/H-04.md` (paquetes por organización) y `specs/H-01.md` (catálogo global público) | CRÍTICO (spec) | Alinear ambas specs antes de escribir la migración |
| Desfase de etiquetas (`C4`/`Regla 4` vs `specs/H-04.md` con `C1–C3`/`Reglas 1–3`) | DUDOSO | Sincronizar la numeración de criterios/reglas entre `specs/H-04.md`, `sesion.ts` y `sesion.test.ts` |
| No se prueba que el email no aparezca en el mensaje de error | DUDOSO | Agregar test análogo al de la contraseña, para el email |
| Sin test de boundary exacto (7 vs 8 caracteres) para la contraseña | DUDOSO | Agregar casos de 7 y 8 caracteres exactos |
| `puedeAdministrar` sin test para un rol fuera del enum | DUDOSO | Agregar test con valor forzado fuera de `RolMiembro` |
| C3 del backlog: rechazo real por Supabase Auth fuera de alcance unitario | DUDOSO | Confirmar cobertura en pruebas de integración/E2E al implementar login |
| Falta test de "falta password por completo" y caso de no-fuga cuando falla la propia contraseña | MENOR | Agregar test simétrico al de "falta email" y caso con contraseña corta |
| Falta test con `datos` no-objeto (`null`/`undefined`/primitivo) | MENOR | Agregar 1-2 casos |
| "No llega a invocar Auth" sin aserción activa | MENOR | Opcional: documentar como garantía estructural (sin import) |
