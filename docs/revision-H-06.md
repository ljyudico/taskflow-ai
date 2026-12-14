# Revisión adversarial — H-06 (Asistente de ventas y soporte con herramientas)

> Generado por el subagente `revisor-test`. C2 y las piezas impuras (herramientas concretas, `responderAsistente`) quedan fuera de alcance por instrucción explícita: la spec las asigna a `evals/` con un modelo guionado. Complementado con una segunda pasada adversarial el 2026-12-13.

## Hallazgos y qué se hizo

| Hallazgo | Severidad | Estado |
|---|---|---|
| En `herramientas.test.ts`, ningún test distinguía una inversión de la rama `instanceof Error ? error.message : String(error)` (el `toContain` no detecta el prefijo "Error: " que agrega `String()`, y el caso no-Error no verificaba contenido) | CRÍTICO | **Atendido**: ambos tests ahora usan igualdad exacta (`toEqual`) contra el mensaje esperado |
| `SituacionCliente` (schema Zod) nunca se ejercitaba con `.safeParse()`, solo como tipo TS | DUDOSO | **Atendido**: agregados tests que confirman que rechaza un valor fuera del enum y acepta los 3 válidos |
| Faltaba caso borde de `ejecutarHerramienta` con error sin mensaje / rechazo `null` | DUDOSO | **Atendido**: agregados 2 tests (`Error` vacío, rechazo `null`) |
| Discrepancia de forma entre el contrato documentado (`situacion?:`) y la implementación real (parámetro con valor por defecto) | MENOR | **Atendido**: corregida la firma en `specs/H-06.md` para que coincida con el código, y agregado un test que llama `recomendarEscalon(undefined)` explícitamente |
| Invariante cruzada con el enum `Escalon` de H-01 solo protegida vía tipos de TypeScript, no por un test runtime en H-06 | MENOR | No atendido — razonable dado que es protección type-level; se deja anotado |

## Segunda pasada adversarial (2026-12-13)

Revisión complementaria frente a `specs/H-06.md`, `lib/asistente/herramientas.ts`, `lib/asistente/recomendacion.ts` y sus tests:

- **Coincidencias confirmadas:** los 4 hallazgos atendidos en la primera pasada quedaron bien resueltos (`toEqual` en `herramientas.test.ts:18,24` mata la inversión de `instanceof Error`, `SituacionCliente.safeParse()` ya está probado y la firma por defecto de `recomendarEscalon` coincide con la spec). También es acertada la nota de seguridad en `specs/H-06.md` Regla 3 sobre sanitizar `error.message` en `agente.ts`.
- **`recomendarEscalon` no es fail-safe ante valores fuera del enum en runtime — DUDOSO fuerte:** aunque `SituacionCliente.safeParse()` se prueba aparte, `recomendarEscalon` (`lib/asistente/recomendacion.ts:18-20`) accede directo a `ESCALON_POR_SITUACION[situacion]` sin validar ni aplicar fallback (`?? "sprint_diagnostico"`). Si en runtime llega un string no válido desde un tool-call del modelo sin validación previa, devuelve **`undefined`** silenciosamente en vez de aplicar la falla segura de Regla 1 (`"sprint_diagnostico"`).
- **Contradicción menor de contrato en el test de `Error()` vacío (`tests/asistente/herramientas.test.ts:27-33`) — DUDOSO:** el test fija `expect(resultado).toEqual({ ok: false, error: "" })` y el de rechazo `null` acepta `"null"`. Esto choca con la redacción de `specs/H-06.md` C3 (*"devuelve `{ ok: false, error }` con un mensaje claro"*): conviene o bien devolver un mensaje fallback cuando el error esté vacío, o bien aclarar en la spec que `ejecutarHerramienta` entrega el detalle crudo (incluso vacío) y `agente.ts` siempre mapea al mensaje claro para el visitante.
- **Cobertura completa de la historia (C2, herramientas concretas y `evals/asistente.test.ts`) inexistente — CRÍTICO (historia completa):** aunque se excluyó del alcance unitario, todavía no existen `lib/asistente/agente.ts`, las herramientas concretas (`buscarCatalogo`, `consultarPrecios`, `consultarCumplimiento`) ni el directorio `evals/`, por lo que C2 tiene 0% de cobertura ejecutable hoy.
- **Excepción síncrona dentro de `accion` — MENOR:** todos los tests de `herramientas.test.ts` pasan callbacks `async` o `Promise.reject`; falta un caso con callback síncrono que lance antes de devolver una promesa.

## Resumen para decidir (consolidado)

| Hallazgo | Severidad | Estado / Acción sugerida |
|---|---|---|
| C2, herramientas concretas, `agente.ts` y `evals/asistente.test.ts` inexistentes | CRÍTICO (historia completa) | Implementar herramientas concretas, `agente.ts` y `evals/asistente.test.ts` con modelo guionado antes de cerrar H-06 |
| `recomendarEscalon` devuelve `undefined` si recibe un valor fuera del enum en runtime | DUDOSO | Hacer fail-safe (`ESCALON_POR_SITUACION[situacion] ?? "sprint_diagnostico"` o validar con `SituacionCliente`) y agregar test con valor desconocido |
| `ejecutarHerramienta` devuelve `error: ""` / `"null"` frente a C3 ("mensaje claro") | DUDOSO | Definir fallback no vacío en `ejecutarHerramienta` o aclarar en la spec que el mapeo a mensaje claro es 100% responsabilidad de `agente.ts` |
| Sanitización de `error.message` antes de mostrarlo al visitante | DUDOSO (pendiente en `agente.ts`) | Mantener la nota de Regla 3 y cubrirla con test cuando se implemente `agente.ts` |
| Invariante cruzada con `Escalon` de H-01 solo protegida a nivel de tipos | MENOR | Descartable (ya anotado en la primera pasada) |
| Callback síncrono que lanza en `ejecutarHerramienta` | MENOR | Opcional: agregar 1 test con `() => { throw new Error(...); }` |

## Resumen

Tras aplicar los hallazgos de mayor señal (1 CRÍTICO + 2 DUDOSO + 1 MENOR) en la primera pasada, la suite de H-06 quedó en 11/11 archivos, 67/67 pruebas, typecheck y lint limpios. La segunda pasada añade los huecos runtime y de cobertura completa en la tabla consolidada superior.
