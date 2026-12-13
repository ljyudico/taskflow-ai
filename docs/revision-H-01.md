# Revisión adversarial de pruebas · H-01 (Catálogo de paquetes)

> Generado por el subagente `revisor-test` (ver `.claude/agents/revisor-test.md`; originalmente citado como `adversarial-test-reviewer.md`) el 2026-12-09, contra `specs/H-01.md` y los tests vigentes en ese momento (`tests/catalogo/texto-precio.test.ts`, `tests/catalogo/paquete.test.ts`). Complementado con una segunda pasada adversarial el 2026-12-13. No modifica código ni tests — es un reporte para que una persona decida qué atender.

## C1 · Catálogo agrupado por vertical, con descripción y rango de precio

- **Cobertura real:** solo el fragmento de precio está probado, en `tests/catalogo/texto-precio.test.ts:5-9`. No existe ningún test (unitario ni E2E) que verifique agrupación por vertical, presencia de los tres escalones, ni que se muestre `descripcion`. El plan "Cómo se prueba" de la spec delega esa parte a `e2e/catalogo.spec.ts`, pero ese archivo **no existe**, y tampoco existe `app/catalogo/page.tsx`.
- **Veredicto: CRÍTICO** — C1 tal como está escrito en la spec no está probado; solo se probó una subcláusula ("rango de precio cuando sea Sprint de diagnóstico"), no el criterio completo.
- Nota aparte sobre el test que sí existe (`texto-precio.test.ts:5-9`, assert contra `"$29–$2,000 USD/mes"`): es un string exacto, acoplado al formato (`toLocaleString("en-US")`, el carácter en-dash, el orden "$X–$Y"). Si cambia el locale o el separador de miles, el test rompe sin que haya un bug de negocio. Pero sí detecta bien una inversión desde/hasta (29 y 2000 son suficientemente distintos). Veredicto parcial: **DUDOSO** (frágil, pero no falso-positivo en la lógica que importa).

## C2 · Filtrar por vertical solo oculta otras verticales

- No existe ninguna función de filtro en `lib/catalogo/` ni test unitario que la ejercite. Depende enteramente de `e2e/catalogo.spec.ts`, inexistente.
- **Veredicto: CRÍTICO** — criterio sin ninguna prueba, unitaria o E2E, en el repo actual.

## C3 · Paquete no disponible → mensaje claro, no se muestra como comprable

- No hay ningún test en el contexto del catálogo que verifique esto. Lo único relacionado con `disponible=false` vive en `tests/carrito/carrito.test.ts`, que prueba el bloqueo al *agregar al carrito* (H-02), no "cómo se ve en el catálogo" (H-01). Son historias y comportamientos distintos — bloquear el alta vs. mostrar el catálogo con el aviso.
- **Veredicto: CRÍTICO** — la tabla "Cómo se prueba" de la spec asigna C3 a E2E inexistente; a nivel unitario no hay sustituto.

## C4 · Implementación/Licencia nunca muestran cifra

- Bien cubierto: `texto-precio.test.ts:17-27` prueba explícitamente ambos escalones contra el string exacto `"Cotización según alcance"`.
- Prueba mental: si la implementación mostrara una cifra cuando `precioDesde`/`precioHasta` son `null` para esos escalones, el test fallaría. Si invirtiera la condición (`===` en vez de `!==`), también fallaría.
- **Veredicto: sin hallazgo** (test sólido, hace lo que dice).

## Hallazgo transversal

`tests/catalogo/paquete.test.ts` sí usa `Paquete.parse()` y por tanto prueba los `.refine()` del esquema de verdad (rango completo y válido para Sprint de diagnóstico, ningún precio para Implementación/Licencia). Esto contrasta con H-02 (ver `docs/revision-H-02.md`) y es una buena práctica — vale la pena preservarla como referencia para futuras historias.

## Segunda pasada adversarial (2026-12-13)

Revisión complementaria sobre los hallazgos de la primera pasada y lo que quedó sin reportar frente a `specs/H-01.md`, `lib/catalogo/texto-precio.ts`, `lib/catalogo/paquete.ts` y sus tests:

- **C1, C2 y C3 (coincidencia en los CRÍTICOS; matiz en el DUDOSO de C1):** se confirman los tres veredictos **CRÍTICO** (faltan `app/catalogo/page.tsx`, la lógica de filtro por vertical y `e2e/catalogo.spec.ts`), así como el acierto de distinguir el bloqueo del carrito (H-02) del aviso en el catálogo (H-01) en C3. En cuanto al **DUDOSO** por comparar el string exacto `"$29–$2,000 USD/mes"` en `texto-precio.test.ts:5-9`, el riesgo es menor de lo señalado: usar `en-US` para fijar comas en miles de USD es una decisión explícita de presentación en `lib/catalogo/texto-precio.ts:8-15`, y en un formateador de texto el assert exacto sí protege ese contrato.
- **C4 — Reevaluación a DUDOSO (hueco de mutación en `texto-precio.test.ts`):** la primera pasada marcó C4 como "sin hallazgo", pero la prueba mental de mutación quedó incompleta. En `lib/catalogo/texto-precio.ts:5`, la guarda es `p.escalon !== "sprint_diagnostico" || p.precioDesde === null || p.precioHasta === null`. Si se **elimina** `p.escalon !== "sprint_diagnostico" ||` y se deja solo el chequeo de `null`, los tests de C4 (`texto-precio.test.ts:17-27`) **siguen pasando en verde** porque ambos pasan `precioDesde: null, precioHasta: null`. Así, `texto-precio.test.ts` no demuestra que `textoPrecio` suprima cifras si recibiera un paquete `implementacion`/`licencia` con precios cargados sin pasar por `Paquete.parse()`.
- **Filas omitidas de "Cómo se prueba" en `specs/H-01.md:113-120` — CRÍTICO:** la primera pasada solo revisó C1–C4 y omitió dos verificaciones explícitas de la spec:
  1. **Regla 1 (acceso sin sesión):** asignada a `e2e/catalogo.spec.ts` (inexistente).
  2. **Constraint de esquema (`precio_solo_sprint`):** asignada a `supabase/tests/paquetes.sql` (pgTAP) y a la migración `supabase/migrations/<fecha>_catalogo_paquetes.sql`; ninguno de los dos existe todavía.
- **Huecos y divergencia en `paquete.ts` / `paquete.test.ts` — DUDOSO / MENOR:**
  1. El test `"acepta Implementación o Licencia sin precio"` (`tests/catalogo/paquete.test.ts:30-34`) solo prueba `implementacion`; nunca ejercita `licencia` con `precioDesde: null, precioHasta: null` (**MENOR**).
  2. `lib/catalogo/paquete.ts:24-29` agrega un segundo `.refine()` que **rechaza** `sprint_diagnostico` cuando ambos precios son `null`, lo cual es más estricto que el contrato de `specs/H-01.md:42-45` (que solo define el primer `.refine()`). Además, `tests/catalogo/paquete.test.ts:36-39` solo prueba extremos parciales (`29/null` y `null/2000`), nunca el caso `null/null` (**DUDOSO**).
- **Referencia corregida en el encabezado — MENOR:** la primera pasada citaba `.claude/agents/adversarial-test-reviewer.md`, pero el archivo real en el repositorio es `.claude/agents/revisor-test.md`.

## Resumen para decidir

| Criterio / hallazgo | Veredicto | Acción sugerida |
|---|---|---|
| C1 | CRÍTICO (parcial) + DUDOSO matizado (string exacto razonable para formateador) | Implementar `app/catalogo/page.tsx` + `e2e/catalogo.spec.ts`, o aceptar explícitamente que v1 solo prueba el precio |
| C2 | CRÍTICO | Igual que C1 — falta función de filtro y/o página + E2E |
| C3 | CRÍTICO | Igual — falta vista de catálogo con el aviso de no disponible |
| C4 (mutación en `texto-precio.test.ts`) | DUDOSO (reevaluado desde "Sin hallazgo") | Agregar tests en `texto-precio.test.ts` pasando precios no nulos para `implementacion`/`licencia`, o documentar que solo `Paquete.parse()` garantiza ese invariante |
| Regla 1 (acceso sin sesión) y constraint SQL (`precio_solo_sprint`) | CRÍTICO | Crear la migración de `public.paquetes` + `supabase/tests/paquetes.sql` (pgTAP) y cubrir acceso sin sesión en `e2e/catalogo.spec.ts` |
| Divergencia del segundo `.refine()` en `paquete.ts` (`sprint_diagnostico` con `null/null`) | DUDOSO | Alinear `specs/H-01.md` con `lib/catalogo/paquete.ts` y decidir si `sprint_diagnostico` sin precios se rechaza (agregar test `null/null` en `paquete.test.ts`) o se permite |
| Caso faltante de `licencia` con `null/null` en `paquete.test.ts` | MENOR | Agregar assert de aceptación para `licencia` sin precio en `tests/catalogo/paquete.test.ts` |
