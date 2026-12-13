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

## Segunda pasada adversarial (2026-12-13)

Revisión complementaria frente a `specs/H-10.md`, `lib/diagnostico/telemetria.ts`, `lib/diagnostico/errores.ts` y `tests/diagnostico/telemetria.test.ts`:

- **Coincidencias confirmadas:** pasar todos los tests de `sensoresFaltantes` y `puedeDiagnosticar` a través de `validarTelemetria()` es una muy buena práctica que evita fixtures no validados; los tests añadidos (lectura corrupta mezclada con válidas y campo `valor` faltante) quedaron bien cubiertos.
- **Mutación sin detectar en `.finite()` (`Infinity` / `-Infinity` no probados) — DUDOSO:** en Zod, `z.number()` ya rechaza `NaN` sin `.finite()`. Como `tests/diagnostico/telemetria.test.ts:16-20` solo prueba `NaN` y nunca `Infinity`/`-Infinity`, si se elimina `.finite()` en `lib/diagnostico/telemetria.ts:6`, **todos los tests siguen pasando en verde** (pese a que `specs/H-10.md` Regla 2 menciona explícitamente valores infinitos).
- **Fix de `issue.path` en `TelemetriaInvalidaError` sin test que lo verifique — DUDOSO / MENOR:** el hallazgo MEDIA de `python-reviewer` se marcó como "Corregido", pero ningún test comprueba que el mensaje del error incluya el path del campo/índice fallido (p.ej. `lecturas.1.valor`); revertir ese cambio no rompería ningún test.
- **Falta caso con sensor extra fuera de `SENSORES_MINIMOS` en `puedeDiagnosticar` / `sensoresFaltantes` — DUDOSO:** hoy `puedeDiagnosticar` solo se prueba con 3 sensores mínimos válidos y con 1 sensor (`telemetria.test.ts:86-104`). Pasar 3 sensores donde uno no es mínimo (p.ej. `temperatura`, `vibracion`, `corriente`) evitaría que una mutación por conteo (`presentes.size >= 3`) pase desapercibida.
- **C1 y C2 del backlog (`lib/diagnostico/agente.ts` + `evals/diagnostico.test.ts`) sin cobertura ejecutable — CRÍTICO (historia completa):** el veredicto `"CRÍTICO: Ninguno"` aplica solo a C3/C4/C5; la generación del diagnóstico causal (C1) y la citación de sensores (C2) siguen sin implementación ni evals.
- **Solo espacios en `lineaId` / `sensorId` — MENOR:** `z.string().min(1)` sin `.trim()` en `lib/diagnostico/telemetria.ts:5,12` acepta `"   "`.

## Resumen para decidir (consolidado)

| Hallazgo | Severidad | Estado / Acción sugerida |
|---|---|---|
| C1 y C2 del backlog (`lib/diagnostico/agente.ts` y `evals/diagnostico.test.ts`) inexistentes | CRÍTICO (historia completa) | Implementar agente/herramienta y evals con modelo guionado antes de cerrar H-10 |
| `.finite()` no probado contra `Infinity`/`-Infinity` (borrar `.finite()` no rompe tests) | DUDOSO | Agregar caso de `Infinity` y `-Infinity` en `telemetria.test.ts` |
| Falta caso con sensores extra (3 sensores donde falta uno de `SENSORES_MINIMOS`) | DUDOSO | Agregar test con `temperatura`, `vibracion` y un sensor no mínimo (p.ej. `corriente`) |
| Fix de `issue.path` en `TelemetriaInvalidaError` sin assert que lo proteja | DUDOSO / MENOR | Opcional: verificar que el mensaje mencione el path (p.ej. `lecturas.1.valor`) en el test de lectura corrupta mezclada |
| Solo espacios aceptados en `lineaId` / `sensorId`, `sensorId` duplicado y mismo `valor` por defecto en helper | MENOR | Opcional: añadir `.trim()` en `lineaId`/`sensorId` |

## Resultado final

116/116 tests passing, `tsc --noEmit` limpio, `eslint .` limpio. La segunda pasada añade los huecos de mutación (`.finite()`, sensores extra) y los pendientes de C1/C2 en la tabla consolidada superior.
