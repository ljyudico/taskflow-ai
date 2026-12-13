# Revisión adversarial de pruebas · H-01 (Catálogo de paquetes)

> Generado por el subagente `adversarial-test-reviewer` (ver `.claude/agents/adversarial-test-reviewer.md`) el 2026-12-09, contra `specs/H-01.md` y los tests vigentes en ese momento (`tests/catalogo/texto-precio.test.ts`, `tests/catalogo/paquete.test.ts`). No modifica código ni tests — es un reporte para que una persona decida qué atender.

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

## Resumen para decidir

| Criterio | Veredicto | Acción sugerida |
|---|---|---|
| C1 | CRÍTICO (parcial) + DUDOSO (string frágil) | Implementar `app/catalogo/page.tsx` + `e2e/catalogo.spec.ts`, o aceptar explícitamente que v1 solo prueba el precio |
| C2 | CRÍTICO | Igual que C1 — depende de la misma página/E2E inexistente |
| C3 | CRÍTICO | Igual — falta vista de catálogo con el aviso de no disponible |
| C4 | Sin hallazgo | Ninguna |
