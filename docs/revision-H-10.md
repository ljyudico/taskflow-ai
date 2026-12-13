# Revisión H-10 — Diagnóstico de causa raíz en línea de producción (Manufactura)

## Revisión de código (python-reviewer)

**Veredicto:** APROBADO (sin CRÍTICO ni HIGH).

| Hallazgo | Severidad | Estado |
|---|---|---|
| `TelemetriaInvalidaError` concatenaba solo `issue.message` sin `issue.path`, sin indicar qué lectura/campo falló cuando hay varias lecturas | MEDIA | **Corregido** — ahora incluye `${i.path.join(".")}: ${i.message}` |
| No usa `Error.captureStackTrace` ni expone el `ZodError` original como `cause` | BAJA | Sin acción — bajo impacto, stack nativo de V8 ya funciona por herencia |
| Faltaba test de lectura corrupta mezclada con lecturas válidas (confirmar que una sola lectura mala invalida toda la telemetría) | BAJA | **Corregido** — test añadido |
| Faltaba test de `sensorId` duplicado | BAJA | Sin acción — no rompe nada, solo documentaría comportamiento de `Set` |

## Revisión adversarial de pruebas (revisor-test)

Alcance: C3, C4, C5 (el agente/modelo y la herramienta real de telemetría quedan fuera, según la spec).

**CRÍTICO:** Ninguno. Los tests de C3/C4/C5 ejercitan lógica real vía `validarTelemetria` (sin fixtures a mano), usan `toThrow(TipoDeError)` en vez de strings frágiles, y pasan la mutación mental de las inversiones de lógica obvias (condición negada, off-by-one en el filtro, comparación de longitud invertida).

| Hallazgo | Severidad | Estado |
|---|---|---|
| Faltaba test de una lectura individual con un campo faltante (p. ej. sin `valor`), pese a que la Regla 2 lo menciona explícitamente como caso de corrupción | DUDOSO | **Corregido** — test añadido |
| En los tests de C5 las tres lecturas comparten el mismo `valor` por defecto del helper | MENOR | Sin acción — no afecta lo que se prueba |

## Resultado final

116/116 tests passing, `tsc --noEmit` limpio, `eslint .` limpio.
