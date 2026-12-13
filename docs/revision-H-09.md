# Revisión H-09 — Aprobación humana de órdenes de alto valor

## Revisión de código (python-reviewer)

**Veredicto inicial:** cambios requeridos (HIGH).

| Hallazgo | Severidad | Estado |
|---|---|---|
| `rechazarOrden` no validaba `motivo` en runtime: un string vacío `""` pasaba, violando el propio schema `ResultadoRechazo` (`min(1)`) y la constraint SQL de la migración | HIGH | **Corregido** — `rechazarOrden` ahora valida el resultado con `ResultadoRechazo.parse()` antes de devolverlo; test añadido (`motivo: ""` debe lanzar) |
| Colisión de nombre: `EstadoOrden` en `aprobacion.ts` (4 valores) vs `EstadoOrden` en `orden.ts` (literal único) | MEDIA | **Corregido parcialmente** — documentado con comentario explícito en el código sobre cuál es la fuente de verdad transitoria; no se renombra para no romper el contrato de la spec |
| Duplicación del chequeo de transición en `aprobarOrden`/`rechazarOrden` | BAJA | **Corregido** — extraído a `asegurarPendienteAprobacion()` |

## Revisión adversarial de pruebas (revisor-test)

Alcance: C1-C5 (persistencia, RLS, notificación e integración con `construirOrden` quedan fuera, según la spec).

**CRÍTICO:** El mismo hallazgo que `python-reviewer` — `ResultadoRechazo` sin `.parse()` en runtime, sin test que lo expusiera (`motivo: ""`). **Corregido** (mismo fix).

| Hallazgo | Severidad | Estado |
|---|---|---|
| Notificación real al cliente (backlog C3) no tiene ticket de seguimiento visible | DUDOSO | Anotado explícitamente en `specs/H-09.md` § Fuera de alcance, pendiente de que la persona cree el ticket de seguimiento |
| Asserts `toEqual` con strings exactos (fecha ISO, motivo) | DUDOSO | Sin acción — frágil ante refactors cosméticos pero detecta inversiones reales de lógica |
| Falta test de `determinarEstadoInicial([])` / `requiereAprobacionHumana([])` | MENOR | **Corregido** — test añadido |
| "el estado no cambia" en C5 no aplica literalmente a funciones puras sin estado mutable | MENOR | Sin acción — observación correcta, no es un hueco real |

## Segunda pasada adversarial (2026-12-13)

Revisión complementaria frente a `specs/H-09.md`, `lib/pedido/aprobacion.ts`, `lib/pedido/orden.ts` y `tests/pedido/aprobacion.test.ts`:

- **Coincidencias confirmadas:** el fix de `motivo: ""` con `ResultadoRechazo.parse()`, la extracción de `asegurarPendienteAprobacion()`, la documentación sobre la colisión de nombres de `EstadoOrden` y el aviso de notificación real pendiente (backlog C3) son acertados.
- **Matiz sobre `toEqual` con fecha ISO y motivo (primera pasada lo marcó DUDOSO):** la fecha sale de `Date.prototype.toISOString()` (estándar determinista) y el motivo es el valor literal pasado como input (`"Precio fuera de política"`), no copy de interfaz; usar `toEqual` ahí es apropiado, no frágil.
- **Inexactitud menor en el reporte previo:** la fila `determinarEstadoInicial([]) / requiereAprobacionHumana([])` se marcó como "Corregido — test añadido", pero en `tests/pedido/aprobacion.test.ts:35-50` solo se añadió `requiereAprobacionHumana([])`, no `determinarEstadoInicial([])` (**MENOR**).
- **Test de `motivo: ""` con `.toThrow()` genérico, `ZodError` crudo y aceptación de solo espacios — DUDOSO:**
  1. `tests/pedido/aprobacion.test.ts:83` usa `.toThrow()` sin especificar tipo de error (pasaría incluso con un `TypeError` o `TransicionInvalidaError` accidental).
  2. `ResultadoRechazo` (`lib/pedido/aprobacion.ts:43`) valida `z.string().min(1).nullable()` sin `.trim()`, por lo que `motivo: "   "` pasa sin error.
  3. A diferencia del resto de `lib/pedido/` (`CarritoVacioError`, `ContactoInvalidoError`, `TransicionInvalidaError`), `rechazarOrden` expone un `ZodError` crudo en vez de un error tipado de dominio.
- **`aprobarOrden` no usa `ResultadoAprobacion.parse()` ni contempla `Date` inválida — DUDOSO / MENOR:** `ResultadoAprobacion` está exportado (`aprobacion.ts:30-34`) pero nunca se invoca `.parse()` en código ni tests; un `new Date("invalida")` dispara `RangeError` crudo en `ahora.toISOString()`.
- **Integración con H-03 (`construirOrden`), migración SQL, pgTAP y E2E pendientes — CRÍTICO (historia completa):** hoy `construirOrden` (`lib/pedido/orden.ts:58`) sigue fijando `"pendiente_contacto"` incluso para órdenes de Licencia porque aún no invoca `determinarEstadoInicial()`, y siguen pendientes `supabase/migrations/<fecha>_pedido_aprobacion.sql`, `supabase/tests/ordenes.sql` y `e2e/pedido.spec.ts`.

## Resumen para decidir (consolidado)

| Hallazgo | Severidad | Estado / Acción sugerida |
|---|---|---|
| Integración de `construirOrden` con `determinarEstadoInicial`, migración SQL, pgTAP y E2E inexistentes | CRÍTICO (historia completa) | Conectar `construirOrden` con `determinarEstadoInicial`, unificar `EstadoOrden` e implementar migración/E2E/pgTAP antes de cerrar H-09 |
| `rechazarOrden`: test con `.toThrow()` genérico, `ZodError` crudo y `motivo: "   "` aceptado | DUDOSO | Agregar `.trim()` antes de `.min(1)`, evaluar error de dominio (`MotivoRechazoInvalidoError`) y acotar el `.toThrow(Clase)` en `aprobacion.test.ts` |
| Notificación real al cliente (backlog C3) sin ticket de seguimiento | DUDOSO | Crear ticket de seguimiento (ya anotado en `specs/H-09.md`) |
| `aprobarOrden` sin `ResultadoAprobacion.parse()` ni caso de `Date` inválida | DUDOSO / MENOR | Opcional: validar `Date` válida y pasar resultado por `ResultadoAprobacion.parse()` |
| Falta `determinarEstadoInicial([])` (solo se agregó `requiereAprobacionHumana([])`) | MENOR | Opcional: añadir 1 test para `determinarEstadoInicial([])` |
| Asserts `toEqual` (fecha ISO, motivo) y "el estado no cambia" en funciones puras | Descartable | Mantener sin cambios |

## Resultado final

104/104 tests passing, `tsc --noEmit` limpio, `eslint .` limpio. La segunda pasada añade los huecos de `rechazarOrden`/`aprobarOrden` y los pendientes de integración en la tabla consolidada superior.
