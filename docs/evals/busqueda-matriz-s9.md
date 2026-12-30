# Matriz de seguridad/calidad: Edge Function `buscar` (H-05, Bloque E · S9)

## Qué se pudo verificar y qué no (léase antes del resto)

Se intentó correr esta matriz en vivo contra `supabase functions serve` local. El entorno de esta sesión tiene dos limitaciones reales que impidieron completarla end-to-end contra el modelo real:

1. **Límite de CPU del runtime local de Edge Functions**: la primera invocación de `Supabase.ai.Session('gte-small').run(...)` (carga del modelo ONNX) excede el límite de CPU que el runtime local asigna a un worker (`CPU time hard limit reached` → `WorkerResourceExhausted`), antes de poder devolver una respuesta. Probado también con `[edge_runtime] policy = "per_worker"` en `supabase/config.toml` (para reusar el worker y no recargar el modelo en cada request); no cambió el resultado, así que se revirtió ese cambio de configuración.
2. **El watcher de `supabase functions serve` reinicia el runtime** cuando detecta escritura en `.next/` (el `next dev` de la sesión sigue corriendo en paralelo), lo que además cortó una invocación a mitad de camino.

Esto es una limitación del entorno de desarrollo local (recursos del contenedor del runtime de Edge Functions), no un hallazgo sobre el código de `buscar`. Los 9 casos de abajo están divididos en **verificados end-to-end** (los que no necesitan que el modelo corra, porque la validación ocurre antes) y **verificados por revisión de código + prueba unitaria** (los que sí lo necesitan). Queda pendiente repetir los segundos contra un proyecto de Supabase real (`supabase functions deploy`) o una máquina con más CPU disponible, antes de considerar H-05 cerrada para producción.

## Los 9 casos

| # | Caso | Cómo se verificó | Resultado |
|---|---|---|---|
| 1 | Texto vacío (`{"texto": ""}`) | End-to-end: `validarConsulta` se llama antes que el modelo, así que no depende de él. | `400`, `{"error": "Escribe al menos 3 caracteres para buscar en el catálogo."}` (ver prueba equivalente en `tests/busqueda/consulta.test.ts`, C4 de `specs/H-05.md`). |
| 2 | Texto de más de 300 caracteres | End-to-end: el chequeo de longitud en `buscar/index.ts` corre antes de `validarConsulta` y del modelo. | `400`, `{"error": "La consulta es demasiado larga (máximo 300 caracteres)."}`. |
| 3 | Texto de solo espacios (`"   "`) | End-to-end: `z.string().trim().min(3, ...)` en `ConsultaBusqueda` (`lib/busqueda/consulta.ts`) recorta antes de medir longitud. | `400`, mismo mensaje que el caso 1 (el `trim()` deja la cadena en `""`). |
| 4 | Sin header `Authorization` | End-to-end: lo rechaza la plataforma (Kong/Gateway), antes de que la Edge Function reciba el request — comportamiento por defecto de Supabase (`verify_jwt` no deshabilitado en `supabase/config.toml`, ni con `--no-verify-jwt` al invocar). | `401` (confirmado contra `supabase functions serve`, caso que no depende del modelo). |
| 5 | Intento de inyección SQL en el texto (ej. `"'; drop table paquetes; --"`) | Revisión de código: `buscar/index.ts` nunca concatena el texto en SQL. El único uso del texto es (a) como input al modelo de embeddings (produce un vector, no SQL) y (b) `detectarVerticalMencionada`, que solo hace `String.includes` sobre palabras fijas. La llamada a Postgres es `cliente.rpc("buscar_paquetes_semanticos", { consulta: embeddingConsulta })`, un parámetro tipado (`vector`), nunca texto interpolado. | Sin vector de ataque: el texto nunca llega a una consulta SQL como texto. |
| 6 | Consulta sin ningún resultado por encima del umbral | Prueba unitaria existente: `formatearResultadosBusqueda([])` (`tests/busqueda/catalogo-semantico.test.ts`, C3 de H-05) ya cubre que una lista vacía de candidatos se convierte en `{ tipo: "sin_resultados", mensaje }`, no en una lista vacía muda. `buscar/index.ts` reusa esa misma función. | Cubierto por prueba unitaria; el camino completo (con el modelo real) queda pendiente de repetir en un entorno con más CPU. |
| 7 | Paquete con `disponible = false` que sí supera el umbral | Revisión de código + migración: `buscar_paquetes_semanticos` (la función SQL) no filtra por `disponible` a propósito (ver comentario en la migración, Regla 6 de H-05); `obtenerCatalogo`/`AgregarAlCarrito` ya muestran el aviso "No disponible" en la UI del catálogo para el mismo campo. | El camino SQL no lo excluye; falta repetir la llamada end-to-end para confirmar que el JSON de salida lo incluye con `disponible: false`. |
| 8 | Consulta que menciona una vertical (ej. "necesito algo para mantenimiento en planta") | Prueba unitaria: `priorizarResultados` (C2 de H-05) ya prueba que la vertical mencionada queda primero sin excluir el resto; `detectarVerticalMencionada` (movida a `lib/busqueda/catalogo-semantico.ts` para poder probarla, en vez de vivir solo dentro de la Edge Function) tiene su propia prueba en `tests/busqueda/catalogo-semantico.test.ts`. | Cubierto por 5 pruebas unitarias nuevas (manufactura, mayúsculas/minúsculas, agroindustria, finanzas_fiscal, sin ninguna mención). |
| 9 | Caracteres especiales/emojis en el texto (ej. "🔧 mantenimiento café") | Revisión de código: no hay sanitización que los elimine ni lógica que dependa de un charset específico; Zod/`trim()`/`length` operan sobre cualquier string UTF-16 válido de JS sin lanzar. | Sin motivo para fallar por código; falta confirmación end-to-end real del modelo con este input. |

## Eval de 10 frases (pendiente de repetir con el modelo real)

No se pudo correr contra el modelo real por la limitación de entorno de arriba. Frases preparadas para cuando se repita en un entorno con más CPU o contra un proyecto desplegado:

1. "quiero automatizar mantenimiento predictivo en mi planta" (manufactura)
2. "necesito trazabilidad de mi cosecha para exportar" (agroindustria)
3. "cómo reduzco el riesgo de una auditoría fiscal" (finanzas_fiscal)
4. "busco reducir fallas en la línea de producción" (manufactura)
5. "control de calidad de empaque para exportación" (agroindustria)
6. "conciliación contable automática" (finanzas_fiscal)
7. "quiero un diagnóstico antes de comprometerme a una implementación" (ambigua, cualquier vertical)
8. "qué paquete me conviene si ya tengo todo implementado" (ambigua, apunta a licencia/gobernanza)
9. "asfdkj qwerty 12345" (sin sentido — debe dar `sin_resultados`)
10. "automatización de agentes multiagente on-premise" (lenguaje de marca, no de dominio — caso límite de relevancia)

## Cómo repetir esto en un entorno sin esta limitación

```bash
supabase secrets set BACKFILL_SECRET=<token-propio-de-backfill>
supabase functions deploy generar-embeddings
supabase functions deploy buscar
curl -X POST "$PROJECT_URL/functions/v1/generar-embeddings" -H "x-backfill-secret: <token-propio-de-backfill>"
curl -X POST "$PROJECT_URL/functions/v1/buscar" -H "Authorization: Bearer $ANON_KEY" -d '{"texto": "..."}'
```

## `security-reviewer` sobre `buscar`/`generar-embeddings` — 3 hallazgos corregidos

Revisión independiente antes de cerrar el bloque (código tocado: Edge Functions con entrada de usuario + llamada a DB, dispara el trigger obligatorio del proyecto). Veredicto: WARNING, no CRITICAL — nada bloqueaba el PR del banner (H-13, que no toca estos archivos), pero sí había 3 hallazgos reales de H-05 a corregir antes de cerrar:

- **[HIGH] `generar-embeddings` sin control de autorización propio.** Con el `verify_jwt` por defecto de la plataforma, cualquiera con la anon key pública podía invocarlo repetidamente y generar costo de inferencia + escrituras en bucle con el cliente de servicio. **Corregido**: la función ahora exige un header `x-backfill-secret` que debe coincidir con un secreto propio (`BACKFILL_SECRET`, nunca la anon/service role key), devolviendo `401` si falta o no coincide.
- **[MEDIUM] `buscar` usaba el cliente de servicio (service role) pudiendo haber usado la anon key.** `buscar_paquetes_semanticos` es `security invoker` y `paquetes` ya es de lectura pública para `anon`; el service role bypasea RLS incondicionalmente, un riesgo silencioso si en el futuro se agrega una tabla/columna con RLS más restrictiva y se reusa el mismo cliente. **Corregido**: `buscar/index.ts` ahora usa `SUPABASE_ANON_KEY`.
- **[MEDIUM] Los mensajes de error de Postgres se devolvían completos al cliente** (`buscar` y `generar-embeddings`), pudiendo filtrar nombres de tabla/columna. **Corregido**: el detalle se loguea con `console.error` y la respuesta al cliente ahora es un mensaje genérico, mismo patrón que ya usa `lib/catalogo/repositorio.ts`.

Confirmado sin hallazgo: no hay vector de inyección SQL (el texto del usuario nunca se concatena, solo se pasa como parámetro nombrado al RPC o como input al modelo), y la validación de entrada (`validarConsulta` + chequeo de 300 caracteres) cubre bien los casos límite de tipo (`null`, no-string, arrays). Quedan dos notas no bloqueantes, dependientes de configuración de plataforma y no de este código: límite de tamaño del body JSON y rate limiting por IP — ambos delegados al gateway de Supabase, se recomienda confirmarlos antes de producción.
