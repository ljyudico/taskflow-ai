# Revisión adversarial — Prioridad 3 (validaciones de borde y alineación de contratos/specs)

Seguimiento de la lista priorizada de 24 ítems surgida de las 12 revisiones adversariales (H-01 a H-12). Prioridad 1 (6 bugs reales, PR #10) y Prioridad 2 (6 huecos de mutation-testing, PR #11) ya están mergeadas. Este documento cubre los 6 ítems de Prioridad 3.

## Ítems cubiertos

| # | Historia | Qué se hizo | ¿Bug o feature faltante? |
|---|---|---|---|
| 13 | H-03/H-09/H-10/H-11 | `.trim()` en `DatosContacto` (H-03), `ResultadoRechazo.motivo` (H-09), `lineaId`/`sensorId` (H-10), `loteId`/`numero`/`documentos` (H-11); se acotó un `.toThrow()` genérico a `z.ZodError` en `tests/pedido/aprobacion.test.ts` | Hueco de validación (texto de solo espacios pasaba como válido) |
| 14 | H-02 | Regla 7 ("quitar línea / bajar cantidad a 0") no tenía **ninguna** implementación. Se agregaron `quitarDelCarrito` y `actualizarCantidadEnCarrito` en `lib/carrito/carrito.ts`, con nuevo criterio C6 en `specs/H-02.md` | **Feature faltante** (confirmado con el usuario antes de implementar) |
| 15 | H-04/H-05 | Se investigó la supuesta desalineación de numeración C1–C4 entre specs y tests — **no se reprodujo** (ya coinciden en ambos archivos) | No aplica, sin cambios |
| 16 | H-07 | `ResultadoAsignacion` pasó de type TS plano a `z.discriminatedUnion` validado en runtime (`tiempoRespuestaHoras` positivo+finito, `canal` no vacío); `mensajeSiguientePaso` ahora valida con Zod antes de construir el mensaje | Hueco de trust-boundary (sin validación runtime) |
| 17 | H-01/H-06/H-09 | (a) `specs/H-01.md` documenta el segundo `.refine()` ya existente en `paquete.ts` (doc-only); (b) `ejecutarHerramienta` cae a `"Error desconocido"` en vez de `""` (confirmado con el usuario); (c) `aprobarOrden` valida explícitamente una `Date` inválida con el nuevo `FechaInvalidaError` | (a) doc, (b) decisión de producto aplicada, (c) hueco de claridad (antes dependía de un `RangeError` nativo) |
| 18 | H-04/H-05/H-08/H-11 | Tests de borde: password 7 vs 8 caracteres y no-fuga de email (H-04); orden secundario por similitud con 2+ candidatos del mismo grupo (H-05); combinaciones parciales `{vertical, escalonInteres: null}` (H-08); `documentos: []` para fda/senasica (H-11) | Sin bugs, solo cobertura |

## Decisiones de producto confirmadas con el usuario antes de implementar

- **Item 14:** se decidió implementar la Regla 7 ahora (no diferirla a un ticket aparte), ya que la spec de H-02 ya la declaraba sin ninguna función que la cumpliera.
- **Item 17(b):** el fallback de `ejecutarHerramienta` ante un `Error` sin mensaje es el texto literal `"Error desconocido"`.

## Revisión por agentes (python-reviewer + security-reviewer, en paralelo)

Sin hallazgos CRÍTICO/HIGH. Aplicados:

- **MEDIUM (python-reviewer):** faltaba un test simétrico a `agregarAlCarrito` para `actualizarCantidadEnCarrito` con cantidad positiva fraccionaria/`NaN`. Agregado (`tests/carrito/carrito.test.ts`), confirma que el mismo contrato Zod (`ItemCarrito.shape.cantidad`) rechaza ambos casos.
- **MEDIUM (python-reviewer):** los `.trim()` agregados no solo validan (rechazan solo-espacios), también **normalizan** valores válidos con espacios al borde (ej. `" Ana "` → `"Ana"`). Es el comportamiento deseado, documentado ahora explícitamente en `specs/H-03.md` con un comentario en el contrato de `DatosContacto`.
- **LOW (python-reviewer, no aplicado):** el mensaje de `PaqueteNoEncontradoError` ("ya no existe en el catálogo") queda semánticamente un poco desalineado al reutilizarlo en `actualizarCantidadEnCarrito` (caso "no está en el carrito"). Cosmético, no bloqueante — se deja para una futura limpieza de mensajes si se vuelve a tocar ese archivo.
- **LOW (python-reviewer, no aplicado):** duplicación menor del patrón de validación de cantidad entre `agregarAlCarrito` y `actualizarCantidadEnCarrito` (nit de DRY). Se evaluó extraer un helper privado, pero no se justifica solo por esto — ambas funciones son cortas y el duplicado es de una sola línea.
- **LOW (security-reviewer, nota para una futura PR, no para esta):** cuando se implemente `asignarYNotificarHumano` (Prioridad 4, impuro), asegurar que el `z.ZodError` que puede lanzar `mensajeSiguientePaso` se capture en una capa superior y no se filtre como mensaje técnico al visitante final.

## Estado

203/203 tests, `npm run typecheck` y `npm run lint` limpios. Rama `fix/adversarial-prioridad-3`.
