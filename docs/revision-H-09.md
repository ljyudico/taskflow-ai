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

## Resultado final

104/104 tests passing, `tsc --noEmit` limpio, `eslint .` limpio.
