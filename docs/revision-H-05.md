# Revisión adversarial — H-05 (Búsqueda semántica en el catálogo)

> Generado por el subagente `revisor-test`. C1 y las piezas impuras (embeddings, `buscar_paquetes_semanticos`) quedan fuera de alcance por instrucción explícita: la spec las asigna a integración/E2E.

## Hallazgos y qué se hizo

| Hallazgo | Severidad | Estado |
|---|---|---|
| `UMBRAL_SIMILITUD` declarado en el contrato de datos de la spec no existía en el código | CRÍTICO | **Atendido**: agregado como export en `lib/busqueda/catalogo-semantico.ts` con un test que fija su valor (0.5), para que sea la única fuente de verdad cuando se implemente la llamada SQL real |
| C4: faltaba el caso límite exacto de 3 caracteres (riesgo de off-by-one no detectado) | DUDOSO | **Atendido**: agregado test de 3 caracteres exactos |
| C2: faltaba el caso "vertical prioritaria sin candidatos de esa vertical" | DUDOSO | **Atendido**: agregado test |
| Etiqueta `(C1)` mal puesta en un test que en realidad cubre C3 | MENOR | **Atendido**: corregida a `(C3)` |
| C2: el orden secundario por similitud dentro de cada grupo nunca se ejercita con más de un candidato por grupo | DUDOSO | No atendido — de bajo riesgo, se deja para cuando haya un caso real con ≥2 candidatos por grupo |
| Test de "solo espacios" en `consulta.test.ts` es redundante tras el `trim()` | MENOR | No atendido — redundante pero inofensivo, no se retira |

## Resumen

Tras aplicar los 4 hallazgos de mayor señal (1 CRÍTICO + 2 DUDOSO + 1 MENOR), la suite de H-05 quedó en 9/9 archivos (3 nuevos para esta historia), 55/55 pruebas, typecheck y lint limpios. Quedan 2 hallazgos de bajo riesgo sin atender, documentados arriba por si se quiere revisar más adelante.
