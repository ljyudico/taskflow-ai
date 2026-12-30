# security-reviewer sobre el agente con herramientas (H-06 v3, Bloque F)

Veredicto: **WARNING** (no bloqueante). 3 hallazgos HIGH y 2 MEDIUM, los 5 corregidos en el
mismo bloque antes de abrir el PR.

## Hallazgos corregidos

| Severidad | Hallazgo | Corrección |
|---|---|---|
| HIGH | `ejecutarBucleAgente` no tenía ningún `SystemMessage`: la única barrera contra una inyección **directa** (no solo indirecta vía catálogo) era qué `tool_calls` decidiera emitir el modelo. | `lib/agente/bucle-manual.ts`: se antepone un `SystemMessage` fijo, nunca construido a partir del texto del visitante, que fija rol/alcance y advierte que el contenido de una herramienta es dato, no instrucción. Probado en `tests/agente/bucle-manual.test.ts`. |
| HIGH | `respuestaFundamentada` comparaba dígitos sueltos contra `JSON.stringify(resultadosHerramientas)`; un precio inventado que calzara por casualidad con los dígitos de un UUID real (paqueteId/pedidoId, casi siempre presentes) pasaba como "fundamentado". | `lib/agente/verificar.ts`: se excluyen los UUID de ambos lados de la comparación antes de extraer cifras. Probado con un caso que reproduce el bypass exacto (`$1111` calzando con un UUID) en `tests/agente/verificar.test.ts`. |
| HIGH | `app/api/chat/route.ts` era un endpoint anónimo sin límite de tasa, con costo real por request (LLM + embeddings vía la Edge Function `buscar`) — riesgo de "unbounded consumption". | `lib/agente/limitador.ts` (`excedeLimite`, 10 solicitudes/minuto por `conversacionId`) integrado en el endpoint antes de invocar el bucle (`429` si se excede). Documentado como límite de una sola instancia (en memoria); un despliegue multi-instancia necesitaría un store compartido, fuera de alcance de esta historia. Probado en `tests/agente/limitador.test.ts` y `tests/agente/route-chat.test.ts`. |
| MEDIUM | El schema de la tool `buscar_productos` no tenía `.max()`: el límite de 300 caracteres solo estaba en la descripción (documentación, no enforcement) y en `validarConsulta`, no en el schema que LangChain valida antes de ejecutar la tool. | `lib/asistente/herramientas.ts`: se agrega `.max(300)` al schema Zod de la tool; `lib/busqueda/consulta.ts` gana el mismo tope en `ConsultaBusqueda` (antes solo tenía `.min(3)`). Al rechazar en el schema, `ejecutarBucleAgente` necesitó envolver la llamada a cada herramienta en un try/catch (Regla 3: un argumento inválido nunca deja el bucle sin respuesta). |
| MEDIUM | `PeticionChat` no acotaba el tamaño de `carrito.items` ni la longitud de `conversacionId`: un body gigante se bufferiza entero en memoria antes de que Zod lo rechace. | `app/api/chat/route.ts`: `conversacionId` con `.max(128)`, `carrito.items` con `.max(50)` (tope de negocio, vía `Carrito.extend(...)`). |

## Puntos revisados sin hallazgo

- SSRF en `buscar_productos`: la URL es siempre `env.NEXT_PUBLIC_SUPABASE_URL` (validada con `z.url()` al leer el entorno); el modelo solo controla el body `{ texto }`, nunca la URL.
- Fuga de errores de Postgres/PostgREST: ya se envuelven en mensajes genéricos y se loguean en servidor (mismo patrón que `supabase/functions/buscar`/`generar-embeddings`).
- Validación de argumentos de las 5 herramientas (`paqueteId` UUID, `cantidad` 1-10, `pedidoId` UUID): los schemas Zod de cada `tool()` bloquean correctamente un valor fuera de rango o de forma inválida.
- `estado_pedido` sin control de dueño: diseño heredado y aceptado de H-03 (pedido por UUID impredecible, sin sesión de comprador — ver `specs/H-06.md` v3), no es nuevo de este código.
- `agregar_al_carrito` nunca escribe: solo devuelve el `efecto` tras validar existencia/disponibilidad contra el catálogo real.
