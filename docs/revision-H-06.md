# Revisión adversarial — H-06 (Asistente de ventas y soporte con herramientas)

> Generado por el subagente `revisor-test`. C2 y las piezas impuras (herramientas concretas, `responderAsistente`) quedan fuera de alcance por instrucción explícita: la spec las asigna a `evals/` con un modelo guionado.

## Hallazgos y qué se hizo

| Hallazgo | Severidad | Estado |
|---|---|---|
| En `herramientas.test.ts`, ningún test distinguía una inversión de la rama `instanceof Error ? error.message : String(error)` (el `toContain` no detecta el prefijo "Error: " que agrega `String()`, y el caso no-Error no verificaba contenido) | CRÍTICO | **Atendido**: ambos tests ahora usan igualdad exacta (`toEqual`) contra el mensaje esperado |
| `SituacionCliente` (schema Zod) nunca se ejercitaba con `.safeParse()`, solo como tipo TS | DUDOSO | **Atendido**: agregados tests que confirman que rechaza un valor fuera del enum y acepta los 3 válidos |
| Faltaba caso borde de `ejecutarHerramienta` con error sin mensaje / rechazo `null` | DUDOSO | **Atendido**: agregados 2 tests (`Error` vacío, rechazo `null`) |
| Discrepancia de forma entre el contrato documentado (`situacion?:`) y la implementación real (parámetro con valor por defecto) | MENOR | **Atendido**: corregida la firma en `specs/H-06.md` para que coincida con el código, y agregado un test que llama `recomendarEscalon(undefined)` explícitamente |
| Invariante cruzada con el enum `Escalon` de H-01 solo protegida vía tipos de TypeScript, no por un test runtime en H-06 | MENOR | No atendido — razonable dado que es protección type-level; se deja anotado |

## Resumen

Tras aplicar los hallazgos de mayor señal (1 CRÍTICO + 2 DUDOSO + 1 MENOR), la suite de H-06 quedó en 11/11 archivos, 67/67 pruebas, typecheck y lint limpios. También se dejó anotado en `specs/H-06.md` (Regla 3) el hallazgo MEDIUM de `python-reviewer` sobre sanitizar `error.message` antes de exponerlo al visitante — pendiente para cuando se implemente `agente.ts`, no para este código.
