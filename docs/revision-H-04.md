# Revisión adversarial — H-04 (Acceso, organizaciones y roles)

> Generado por el subagente `revisor-test`. Es un reporte para decidir, no cambios aplicados.

Alcance: C1 y C2 quedan fuera de esta revisión (cubiertos por pgTAP preexistente, correctamente señalado así en la spec). C4 es un criterio añadido en la spec, declarado explícitamente como "nuevo, no está en el backlog" — no es una reinterpretación oculta.

## C3 · Credenciales con formato inválido → `CredencialesInvalidasError`, sin llegar a Auth
- Cobertura real: 6 tests ejercitan la función real (no mocks), con `toThrow(CredencialesInvalidasError)` — verifican tipo de excepción, no solo "no explota".
- **DUDOSO** — Regla 4 (sin fuga de datos sensibles) solo se prueba para la contraseña; no hay test análogo para el email. Hoy pasa porque el mensaje es estático, pero nada detectaría que alguien interpole el email en el futuro.
- **DUDOSO** — Sin test de boundary exacto del mínimo de contraseña (7 vs 8 caracteres); el caso actual (5 caracteres) no distingue un `min(8)` real de un `min(6)` mal configurado.
- **MENOR** — Falta test simétrico de "falta el campo password por completo" (ya existe el de "falta email").
- **MENOR** — Falta test con `datos` siendo `null`/`undefined`/un primitivo no-objeto.
- **MENOR** — La invariante "no se llega a invocar a Supabase Auth" no tiene ninguna aserción activa (mock/spy); hoy se sostiene solo porque el archivo no importa nada de `lib/supabase/*`.

## C4 · `puedeAdministrar(rol)` → `true` solo para duena/admin
- Cobertura completa del dominio: 4 tests, uno por cada valor del enum. Mutación mental sin huecos (agregar un rol, invertir el booleano, u olvidar un rol del set: todos detectados).
- **DUDOSO** — Sin test con un valor fuera del enum declarado (ej. `"superadmin"` forzado por cast). Como `puedeAdministrar` no llama a `RolMiembro.parse()` internamente, el enum de Zod no protege nada ahí; `.includes()` es fail-safe (da `false`), pero no está verificado explícitamente.

## Resumen para decidir

| Hallazgo | Severidad | Acción sugerida |
|---|---|---|
| No se prueba que el email no aparezca en el mensaje de error (Regla 4) | DUDOSO | Agregar test análogo al de la contraseña, para el email |
| Sin test de boundary exacto (7 vs 8 caracteres) para la contraseña | DUDOSO | Agregar casos de 7 y 8 caracteres exactos |
| `puedeAdministrar` sin test para un rol fuera del enum | DUDOSO | Agregar test con valor forzado fuera de `RolMiembro` |
| Falta test de "falta password por completo" | MENOR | Agregar test simétrico al de "falta email" |
| Falta test con `datos` no-objeto (`null`/`undefined`/primitivo) | MENOR | Agregar 1-2 casos |
| "No llega a invocar Auth" sin aserción activa | MENOR | Opcional: documentar como garantía estructural (sin import), no se considera necesario un spy |

Ningún hallazgo es CRÍTICO; todos son de bajo riesgo dado el tamaño y pureza del módulo.
