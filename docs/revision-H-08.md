# Revisión H-08 — Memoria de preferencias del cliente

## Revisión de código (python-reviewer)

**Veredicto:** APROBADO.

| Hallazgo | Severidad | Estado |
|---|---|---|
| `PreferenciasInvalidasError extends Error` podría necesitar `Object.setPrototypeOf` para que `instanceof` funcione si el target de compilación fuera ES5 | MEDIA | Sin acción — `tsconfig.json` usa `target: ES2022`, donde `instanceof` funciona correctamente sin ese ajuste. Mismo patrón ya usado en `PaqueteNoDisponibleError`, `CarritoVacioError`, `ContactoInvalidoError`, `ConsultaInvalidaError`, `SenalesInvalidasError`. |
| El mensaje de error no indica qué campo específico de Zod falló | BAJA | Sin acción — no lo exige ningún criterio de aceptación. |
| Falta JSDoc más allá del comentario inline | BAJA | Sin acción — consistente con el resto del proyecto. |

## Revisión adversarial de pruebas (revisor-test)

Alcance: C5 (y la validación de forma que C2 exige vía `validarPreferencias`). C1-C4 quedan fuera por ser impuros (pgTAP/integración), según lo documentado en la spec.

**CRÍTICO:** Ninguno. Los tests ejercitan `validarPreferencias` real (sin mocks), distinguen el tipo de error (`toThrow(PreferenciasInvalidasError)`, no `toThrow()` genérico), y la mutación mental de invertir la condición `success`/`!success` sería detectada.

| Hallazgo | Severidad | Estado |
|---|---|---|
| Faltaba el caso simétrico de omitir `escalonInteres` por completo (solo se probaba omitir `vertical`) — una mutación que hiciera `escalonInteres` opcional por accidente no se detectaría | DUDOSO | **Corregido** — test añadido: `rechaza cuando falta el campo escalonInteres por completo` |
| No se probaba `validarPreferencias` con una entrada no-objeto (`null`, string) | DUDOSO | **Corregido** — test añadido: `rechaza una entrada que no es un objeto` |
| No se probaba la combinación "vertical inválida + escalón válido" (solo combinaciones con `null`) | DUDOSO | Sin acción — riesgo bajo, Zod valida cada campo de forma independiente |
| No se verifica `.message`/`.name` del error lanzado | MENOR | Sin acción — no lo exige el criterio |
| No hay test sobre campos extra no declarados (comportamiento "strip" de Zod) | MENOR | Sin acción — no lo exige el criterio |

## Segunda pasada adversarial (2026-12-13)

Revisión complementaria frente a `specs/H-08.md`, `lib/memoria/preferencias.ts`, `lib/memoria/errores.ts` y `tests/memoria/preferencias.test.ts`:

- **Coincidencias confirmadas:** dentro de la función pura `validarPreferencias` (C5), no hay hallazgos críticos; los dos tests añadidos (`falta escalonInteres` y entrada no-objeto `null`/string) quedaron bien cubiertos y el descarte de `Object.setPrototypeOf` (target ES2022) es correcto.
- **Los 4 criterios originales del backlog (C1–C4) tienen 0% de cobertura ejecutable — CRÍTICO (historia completa):** el veredicto `"CRÍTICO: Ninguno"` aplica únicamente a C5 (criterio nuevo añadido en la spec). En el repositorio actual no existen la migración `preferencias_cliente`, la prueba pgTAP `supabase/tests/01_preferencias_rls.test.sql` (C4, aislamiento multi-tenant entre organizaciones), las funciones `leerPreferencias`/`guardarPreferencias`/`borrarPreferencias` ni `e2e/memoria.spec.ts` (C1–C3).
- **Faltan casos parciales válidos en `preferencias.test.ts:6-16` — DUDOSO / MENOR:** solo se prueban ambos campos con valor o ambos `null`; nunca se prueba el escenario más frecuente de C1 (solo vertical definida: `{ vertical: "manufactura", escalonInteres: null }`) ni su simétrico (`{ vertical: null, escalonInteres: "licencia" }`).
- **Pequeñas inconsistencias entre `specs/H-08.md` y el código — MENOR:**
  1. `specs/H-08.md:90` ubica `PreferenciasInvalidasError` en `lib/memoria/preferencias.ts`, cuando en realidad vive en `lib/memoria/errores.ts` (sin re-exportarse).
  2. El SQL de `specs/H-08.md:35-36` usa `public.vertical_paquete`/`public.escalon_paquete` frente a `public.vertical`/`public.escalon` de `specs/H-01.md` y `specs/H-03.md` (anotado en la línea 56, alinear al crear las migraciones).

## Resumen para decidir (consolidado)

| Hallazgo | Severidad | Estado / Acción sugerida |
|---|---|---|
| C1–C4 del backlog (migración `preferencias_cliente`, pgTAP RLS de C4, funciones impuras y E2E) inexistentes | CRÍTICO (historia completa) | Implementar migración con RLS `es_miembro()`, `supabase/tests/01_preferencias_rls.test.sql` y E2E antes de cerrar H-08 |
| Combinaciones parciales válidas (`vertical` con valor + `escalonInteres: null` y viceversa) sin probar | DUDOSO / MENOR | Agregar 2 casos en `tests/memoria/preferencias.test.ts` |
| Combinación `vertical` inválida + `escalonInteres` válido | DUDOSO | Bajo riesgo (ya evaluado en la primera pasada) |
| Ubicación de `PreferenciasInvalidasError` en `specs/H-08.md` y nombres de enum SQL (`vertical_paquete` vs `vertical`) | MENOR | Opcional: alinear spec con `lib/memoria/errores.ts` y `specs/H-01.md` |
| `.message`/`.name` del error y comportamiento `strip` de Zod | MENOR | Descartable (ya evaluado en la primera pasada) |

## Resultado final

89/89 tests passing, `tsc --noEmit` limpio, `eslint .` limpio. La segunda pasada deja documentados los pendientes de cobertura completa (C1–C4) y los casos parciales de `validarPreferencias`.
