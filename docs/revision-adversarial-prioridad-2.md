# Revisión adversarial — Prioridad 2 (huecos de mutation-testing)

Seguimiento de la lista priorizada de 24 ítems surgida de las 12 revisiones adversariales (H-01 a H-12). Prioridad 1 (6 bugs reales) se arregló y mergeó por separado (`docs/revision-adversarial-prioridad-1.md`). Este documento cubre los 6 ítems de Prioridad 2: huecos de cobertura donde el código ya era correcto pero ningún test fallaría si se debilitara la implementación.

## Ítems cubiertos

| # | Historia | Hueco cerrado | Archivo(s) de test | ¿Bug encontrado? |
|---|---|---|---|---|
| 7 | H-02 | `agregarAlCarrito` con 2 paquetes distintos no se agrupan entre sí | `tests/carrito/carrito.test.ts` | No |
| 8 | H-03 | Validación aislada de email/empresa inválidos (sin enmascarar con otro campo inválido) | `tests/pedido/orden.test.ts` | No |
| 9 | H-12 | `filtrarAnomaliasDescartadas` con misma referencia pero distinto tipo | `tests/conciliacion/anomalias.test.ts` | No |
| 10 | H-01/H-02 | `implementacion`/`licencia` nunca muestran/cobran precio aunque tengan `precioDesde`/`precioHasta` cargados (el gating es por escalón, no por null) | `tests/catalogo/texto-precio.test.ts`, `tests/carrito/carrito.test.ts` | No |
| 11 | H-02/H-03 | Suma de 2+ líneas numéricas (no solo la primera) | `tests/carrito/carrito.test.ts`, `tests/pedido/orden.test.ts` | No |
| 12 | H-10/H-12 | Rechazo de `Infinity`/`-Infinity`/`NaN` (no solo no-numérico) y detección de montos negativos atípicos vía `Math.abs()` | `tests/conciliacion/anomalias.test.ts`, `tests/diagnostico/telemetria.test.ts` | No |

Ningún ítem reveló un bug: los 6 confirman invariantes que la implementación ya cumplía. El valor es cerrar el hueco de cobertura para que una futura regresión (p.ej. alguien simplificando `Math.abs()` o la clave compuesta del filtro) sí falle en el test.

## Revisión por agentes (python-reviewer + security-reviewer, en paralelo)

Sin hallazgos CRÍTICO/HIGH. Aplicados:

- **MEDIUM (python-reviewer):** faltaba un caso explícito de `NaN` (no solo `Infinity`) en `validarLote` (`tests/conciliacion/anomalias.test.ts`) para cerrar el hueco de forma más completa frente a `telemetria.test.ts`, que ya lo tenía. Agregado.
- **LOW (python-reviewer):** el UUID usado en el test de "suma 2+ líneas" de `carrito.test.ts` no tenía formato UUID v4 válido (faltaba el nibble de versión), a diferencia del resto de fixtures. Corregido para consistencia.
- **MEDIUM (security-reviewer, investigado y descartado):** se reportó que `precioDesde`/`precioHasta` en `lib/catalogo/paquete.ts` (validados con `z.number().positive().nullable()`) no rechazarían `Infinity`, por el mismo patrón que motivó usar `.finite()` en `Movimiento.monto` y `LecturaSensor.valor`. Se verificó directamente contra la versión instalada (**Zod 4.6.7**): `z.number()` en Zod v4 ya rechaza `Infinity`/`-Infinity` por defecto (comportamiento distinto de Zod v3, que el reviewer asumía). Se agregó un test de regresión en `tests/catalogo/paquete.test.ts` que confirma esto en GREEN inmediato; no se modificó `paquete.ts` porque no hay bug.
- **LOW (security-reviewer, diferido):** `ItemCarrito.cantidad` (`z.number().int().positive()`, sin `.max()`) no tiene cota superior de negocio. No es explotable (no hay riesgo de ejecución ni acceso cruzado de tenant), y el límite correcto depende de una regla de negocio aún no definida (cuántas unidades de un escalón de servicio tiene sentido pedir). Queda pendiente de una decisión de producto, igual que el hueco de H-07 documentado en Prioridad 1.
- **LOW (security-reviewer, diferido):** `ItemOrden.subtotal`/`Orden.totalOrientativo` sin `.finite()` — mismo patrón, pero hoy `construirOrden` no valida su salida contra ese schema en runtime, así que el gap no se ejecuta todavía. Si en el futuro se agrega `Orden.parse(...)` al persistir una orden, conviene añadir `.finite()` en ese momento.

## Estado

177/177 tests, `npm run typecheck` y `npm run lint` limpios. Rama `fix/adversarial-prioridad-2`.
