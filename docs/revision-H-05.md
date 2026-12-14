# Revisión adversarial — H-05 (Búsqueda semántica en el catálogo)

> Generado por el subagente `revisor-test`. C1 y las piezas impuras (embeddings, `buscar_paquetes_semanticos`) quedan fuera de alcance por instrucción explícita: la spec las asigna a integración/E2E. Complementado con una segunda pasada adversarial el 2026-12-13.

## Hallazgos y qué se hizo

| Hallazgo | Severidad | Estado |
|---|---|---|
| `UMBRAL_SIMILITUD` declarado en el contrato de datos de la spec no existía en el código | CRÍTICO | **Atendido**: agregado como export en `lib/busqueda/catalogo-semantico.ts` con un test que fija su valor (0.5), para que sea la única fuente de verdad cuando se implemente la llamada SQL real |
| C4: faltaba el caso límite exacto de 3 caracteres (riesgo de off-by-one no detectado) | DUDOSO | **Atendido**: agregado test de 3 caracteres exactos |
| C2: faltaba el caso "vertical prioritaria sin candidatos de esa vertical" | DUDOSO | **Atendido**: agregado test |
| Etiqueta `(C1)` mal puesta en un test que en realidad cubre C3 | MENOR | **Atendido**: corregida a `(C3)` |
| C2: el orden secundario por similitud dentro de cada grupo nunca se ejercita con más de un candidato por grupo | DUDOSO | No atendido — de bajo riesgo, se deja para cuando haya un caso real con ≥2 candidatos por grupo |
| Test de "solo espacios" en `consulta.test.ts` es redundante tras el `trim()` | MENOR | No atendido — redundante pero inofensivo, no se retira |

## Segunda pasada adversarial (2026-12-13)

Revisión complementaria frente a la versión actual de `specs/H-05.md`, `lib/busqueda/catalogo-semantico.ts`, `lib/busqueda/consulta.ts` y sus tests:

- **Coincidencias confirmadas:** el límite exacto de 3 caracteres (`"sap"`) y la vertical prioritaria sin candidatos quedaron bien cubiertos. También se confirma el hueco pendiente del orden secundario por similitud dentro de cada grupo (hoy todos los tests tienen 1 candidato por grupo, por lo que invertir `b.similitud - a.similitud` en `lib/busqueda/catalogo-semantico.ts:19` no rompe ningún test).
- **`UMBRAL_SIMILITUD` sigue sin consumidor — CRÍTICO / DUDOSO fuerte (reabre el estado "Atendido"):** exportar `UMBRAL_SIMILITUD = 0.5` y probar `expect(UMBRAL_SIMILITUD).toBe(0.5)` no hace cumplir Regla 1 de `specs/H-05.md:7`. Ninguna función de `lib/busqueda/` filtra por `similitud >= UMBRAL_SIMILITUD` (ni existe aún `buscar_paquetes_semanticos`): si llega un candidato con `similitud: 0.1` a `priorizarResultados` o `formatearResultadosBusqueda`, se devuelve como resultado válido.
- **Test de "solo espacios" (`"   "`) NO es redundante (corrección a la primera pasada):** la primera pasada lo marcó como redundante tras `.trim()`, pero por prueba de mutación es el **único test** de `tests/busqueda/consulta.test.ts:24-26` que detectaría si alguien borrara `.trim()` en `lib/busqueda/consulta.ts:5` (`"   "` tiene longitud 3 y pasaría `.min(3)` sin recorte). Debe conservarse.
- **Desfase de numeración con `specs/H-05.md` — DUDOSO:** el reporte y los tests citan **C4**, **Regla 4** y **Regla 5**, mientras que la versión vigente de `specs/H-05.md` solo tiene **Reglas 1–2** y **C1–C3** (donde `validarConsulta` es C3).
- **Asimetría de ordenamiento en `priorizarResultados` (`lib/busqueda/catalogo-semantico.ts:16-18`) — DUDOSO:** sin `verticalPrioritaria` devuelve el array original sin clonar ni ordenar (p.ej. conserva `[0.6, 0.9]`), mientras que con `verticalPrioritaria` ordena ambos grupos por similitud descendente. Conviene definir explícitamente si el comportamiento esperado sin vertical es mantener orden de entrada o también ordenar.
- **Capa real de búsqueda semántica (C1: embeddings + pgvector) inexistente — CRÍTICO a nivel historia completa:** sigue pendiente la migración SQL con vector / `buscar_paquetes_semanticos` y sus pruebas de integración/eval.
- **Detalles menores no reportados — MENOR:** faltan casos en `consulta.test.ts` para `datos` `null`/`undefined` y para verificar el recorte en entrada válida (`"  sap  "` → `"sap"`); además `catalogo-semantico.ts:34` usa voseo (`"Probá"`) frente al tuteo (`"Escribe"`) de `consulta.ts:13`.

## Resumen para decidir (consolidado)

| Hallazgo | Severidad | Estado / Acción sugerida |
|---|---|---|
| `UMBRAL_SIMILITUD` exportado pero sin función que filtre `similitud >= 0.5` | CRÍTICO / DUDOSO | Filtrar en una función pura (p.ej. `filtrarRelevantes` o dentro de `formatearResultadosBusqueda`) y/o conectarlo en `buscar_paquetes_semanticos` con test de candidato `< 0.5` |
| C1 real (embeddings + pgvector + integración/eval) inexistente | CRÍTICO (historia completa) | Implementar migración/función SQL y prueba de integración antes de cerrar H-05 |
| Orden secundario por similitud dentro de cada grupo sin probar con ≥2 candidatos | DUDOSO | Agregar caso en `catalogo-semantico.test.ts` con ≥2 candidatos en la misma vertical y ≥2 fuera de ella |
| Desfase de numeración (`C4`/`Regla 4–5` vs `specs/H-05.md` con `C1–C3`/`Reglas 1–2`) | DUDOSO | Alinear etiquetas de tests y comentarios con la spec vigente |
| Asimetría de ordenamiento en `priorizarResultados` cuando `verticalPrioritaria` es `undefined` | DUDOSO | Confirmar si debe ordenar por similitud también sin vertical o documentar que preserva el orden recibido |
| Test `"   "` en `consulta.test.ts` | Mantener (no es redundante) | Conservarlo porque mata la mutación de quitar `.trim()`; opcional añadir `"  sap  "` → `"sap"` y `null`/`undefined` |
| Inconsistencia de copy (`"Probá"` vs `"Escribe"`) | MENOR | Opcional: unificar tono en los mensajes de usuario |

## Resumen

Tras aplicar los 4 hallazgos de mayor señal (1 CRÍTICO + 2 DUDOSO + 1 MENOR) en la primera pasada, la suite de H-05 quedó en 9/9 archivos (3 nuevos para esta historia), 55/55 pruebas, typecheck y lint limpios. La segunda pasada añade los huecos pendientes en la tabla consolidada superior.
