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

## Resultado final

89/89 tests passing, `tsc --noEmit` limpio, `eslint .` limpio.
