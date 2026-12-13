# Revisión H-12 — Detección de anomalías en conciliación fiscal (Finanzas/Fiscal)

## Nota: hallazgo fuera de código durante la revisión

Al revisar el estado del repo se encontró `specs/H-14.md` (un archivo ya versionado desde la historia del starter del bootcamp, no relacionado con H-01..H-12) borrado del working tree sin que nadie de esta sesión lo pidiera — probable efecto colateral de una subtarea con acceso a Bash. Se restauró con `git checkout -- specs/H-14.md` antes de continuar; no se tocó su contenido.

## Revisión de código (python-reviewer)

**Veredicto inicial:** cambios requeridos.

| Hallazgo | Severidad | Estado |
|---|---|---|
| `detectarDescuadres` no verificaba que la referencia apareciera en **más de una fuente** (Regla 1): dos movimientos de la misma fuente con montos distintos se marcaban como descuadre | CRÍTICO/HIGH | **Corregido** — filtro `new Set(fuentes).size < 2` antes de evaluar; test añadido |
| Comentario de `FACTOR_FUERA_DE_PATRON` desalineado con la implementación real (leave-one-out, no promedio del lote completo) | MEDIA | **Corregido** — comentario explícito en el código y en `specs/H-12.md` |
| `detectarFueraDePatron` era O(n²) (filter+reduce dentro del loop) | MEDIA | **Corregido** — precalculado `sumaTotal` una vez, O(n) |
| `specs/H-14.md` borrado en el working tree sin relación con esta historia | — | Investigado y **restaurado** (ver nota arriba) |
| Falta JSDoc en funciones exportadas; clave de duplicados sin comentario | BAJA | Sin acción |

## Revisión adversarial de pruebas (revisor-test)

Alcance: C1-C6 (el agente/modelo y la persistencia de patrones descartados quedan fuera, según la spec). Nota: esta revisión corrió en paralelo contra el código *antes* del fix del HIGH de "más de una fuente"; su hallazgo equivalente (ver abajo) coincide con el de `python-reviewer` y ya estaba corregido al cerrar la historia.

| Hallazgo | Severidad | Estado |
|---|---|---|
| El contenido de `regla` nunca se verificaba (solo `typeof === "string"` en un test, y ningún test en `detectarDuplicados`/`detectarFueraDePatron`), pese a que C1 exige citar la regla/umbral exacto | CRÍTICO | **Corregido** — tests ahora verifican contenido (`toContain` del umbral/fuente) en los tres detectores |
| `detectarDescuadres` no verificaba "más de una fuente"; el test con ese nombre usaba referencias distintas, no la misma referencia en una sola fuente | CRÍTICO | **Corregido** — mismo fix que `python-reviewer`, test específico añadido |
| Reinterpretación silenciosa: la spec reduce el alcance de C1 (citar `regla`) solo al caso de descuadre, sin nota explícita frente al C1 más amplio del backlog | CRÍTICO (relacionado) | **Corregido** — nota explícita añadida en `specs/H-12.md` C1 aclarando que `regla` aplica a los tres tipos |
| `detectarFueraDePatron` usa "promedio del resto" mientras el contrato decía "promedio del lote", sin documentar la divergencia como decisión deliberada | DUDOSO | **Corregido** — documentado en spec Regla 3 y en comentario del código |
| Fixtures de `Anomalia`/`PatronDescartado` en tests de `filtrarAnomaliasDescartadas` no pasaban por `.parse()` de Zod | DUDOSO | **Corregido** — ahora construidas vía `Anomalia.parse()`/`PatronDescartado.parse()` |
| Test "combina las tres detecciones" usaba `toContain` en vez del arreglo completo | DUDOSO | **Corregido** — ahora verifica el conjunto exacto `movimientoId:tipo` |
| Falta caso límite exacto (`monto === umbral`) y lote de tamaño 1 en `detectarFueraDePatron` | MENOR | Sin acción — riesgo bajo |
| `validarLote` no prueba campos vacíos (`id`/`referencia`) del esquema completo | MENOR | Sin acción — no lo exige el criterio literal |

## Segunda pasada adversarial (2026-12-13)

Revisión complementaria frente a `specs/H-12.md`, `lib/conciliacion/anomalias.ts` y `tests/conciliacion/anomalias.test.ts`:

- **Coincidencias confirmadas:** los 6 hallazgos corregidos en la primera pasada fueron de alta señal y quedaron bien cerrados (`new Set(fuentes).size < 2` en `detectarDescuadres`, verificación de `regla` en los 3 detectores, cálculo O(n), documentación leave-one-out, `.parse()` en `filtrarAnomaliasDescartadas` y assert exacto en `detectarAnomalias`).
- **Mutación sin detectar en `filtrarAnomaliasDescartadas`: nunca prueba "misma referencia, distinto tipo" — CRÍTICO / DUDOSO fuerte:** `tests/conciliacion/anomalias.test.ts:167-198` prueba misma `(tipo, referencia)` y mismo `tipo` con distinta `referencia`, pero nunca misma `referencia` con distinto `tipo` (p.ej. `duplicado` descartado en `REF-1` mientras llega un `descuadre` en `REF-1`). Si se borrara `${d.tipo}:` y `${a.tipo}:` en `lib/conciliacion/anomalias.ts:132-133` (filtrando solo por `referencia`), **todos los tests seguirían pasando en verde** y un falso positivo de duplicado podría ocultar un descuadre real en la misma referencia.
- **Bug de punto flotante IEEE-754 en el límite exacto `TOLERANCIA_DESCUADRE = 0.01` — DUDOSO fuerte:** en `lib/conciliacion/anomalias.ts:65`, `max - min > TOLERANCIA_DESCUADRE` evalúa `100.01 - 100 === 0.010000000000005116 > 0.01` como `true`, generando una falsa alerta con el mensaje contradictorio *"Diferencia de 0.01 ... supera la tolerancia de 0.01"*. Como `anomalias.test.ts:68-72` solo probó `100` vs `100.005` y no `100` vs `100.01`, el bug no fue detectado.
- **Mutaciones sin detectar en `Math.abs()` (montos negativos) y `.finite()` (`Infinity`) — DUDOSO:**
  1. Ningún test incluye montos negativos (egresos o notas de crédito); borrar `Math.abs(...)` en `anomalias.ts:103-108` no rompe ningún test.
  2. `validarLote` (`anomalias.test.ts:32-36`) solo prueba `monto: "cien"`, nunca `NaN`/`Infinity`/`-Infinity`; borrar `.finite()` en `anomalias.ts:11` tampoco rompe ningún test.
- **Persistencia de patrones descartados (C3 entre conciliaciones), `lib/conciliacion/agente.ts` y `evals/conciliacion.test.ts` inexistentes — CRÍTICO (historia completa):** la lógica pura está bien estructurada, pero faltan el agente, los evals y la tabla/persistencia de falsos positivos en Supabase.
- **Detalles menores no reportados — MENOR:**
  1. El helper `mov()` (`anomalias.test.ts:16-23`) construye movimientos a mano sin pasar por `validarLote()` (a diferencia de H-10 y H-11).
  2. En `specs/H-12.md:54` y `specs/H-12.md:102` aún quedó el texto anterior *"promedio del lote"* frente a *"promedio del resto del lote"* de Regla 3.

## Resumen para decidir (consolidado)

| Hallazgo | Severidad | Estado / Acción sugerida |
|---|---|---|
| Persistencia de `PatronDescartado`, `lib/conciliacion/agente.ts` y `evals/conciliacion.test.ts` inexistentes | CRÍTICO (historia completa) | Implementar tabla/persistencia, agente y evals con modelo guionado antes de cerrar H-12 |
| `filtrarAnomaliasDescartadas` sin test de "misma referencia, distinto tipo" (borrar `tipo` de la clave no rompe tests) | CRÍTICO / DUDOSO | Agregar test con `duplicado` descartado en `REF-1` y un `descuadre` en `REF-1` que NO debe filtrarse |
| Bug IEEE-754 en `max - min > TOLERANCIA_DESCUADRE` (`100.01 - 100 > 0.01` da `true`) | DUDOSO | Operar en centavos (`Math.round(monto * 100)`, alineado con `ADR-0001-precios-en-centavos.md`) o comparar con redondeo y agregar test `100` vs `100.01` |
| `Math.abs()` (montos negativos) y `.finite()` (`Infinity`) sin cobertura de mutación | DUDOSO | Agregar caso de outlier negativo en `detectarFueraDePatron` y `Infinity` en `validarLote` |
| `mov()` sin pasar por `validarLote()`, textos "promedio del lote" en `specs/H-12.md:54,102`, límite `monto === umbral` y lote de tamaño 1 | MENOR | Opcional: pasar `mov()` por `Movimiento.parse()` y alinear redacción de la spec |

## Resultado final

153/153 tests passing, `tsc --noEmit` limpio, `eslint .` limpio. La segunda pasada añade los huecos de mutación (`tipo` en descartados, `Math.abs`, `.finite()`), el bug de punto flotante en `TOLERANCIA_DESCUADRE` y los pendientes de integración en la tabla consolidada superior.
