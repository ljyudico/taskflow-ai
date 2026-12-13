# H-05 · Búsqueda semántica en el catálogo — flujo y funciones

> Borrador en lenguaje sencillo del flujo propuesto a partir de `docs/backlog.md` y `docs/PRD.md` (depende de `specs/H-01.md`; pendiente de redactar `specs/H-05.md` e implementar `lib/busqueda/`). No es código, es la explicación de cómo se conecta.

## Diagrama de flujo

Este diagrama muestra solo el **orden en que se llaman las funciones** y qué le pasa cada una a la siguiente. Las ramas de negocio (cómo se prioriza una vertical mencionada en la consulta, cuál es el umbral mínimo de similitud, qué se muestra cuando no hay coincidencias) se detallarán en `specs/H-05.md` — no se repiten aquí.

```mermaid
flowchart LR
  Q[Consulta en lenguaje natural] --> EM["generarEmbeddingConsulta (propuesta)"]
  EM --> VQ[Vector de la consulta]
  VQ --> BS["buscarPaquetesSemanticos (propuesta)"]
  VD["Vertical detectada u opcional"] --> BS
  BS --> LR[Paquetes ordenados por similitud]
  LR --> FR["formatearResultadosBusqueda (propuesta)"]
  FR --> V[Resultados del catálogo o mensaje sin resultados]
```

Para el detalle de los criterios, ver H-05 en `docs/backlog.md` (y `specs/H-05.md` cuando se redacte).

## Qué recibe y qué devuelve cada función

| Función | Qué recibe | Qué devuelve | Errores que puede dar |
|---|---|---|---|
| **generarEmbeddingConsulta** (propuesta: `lib/busqueda/embeddings.ts`) | El texto libre que escribió el visitante describiendo su necesidad o dolor operativo. | Un vector numérico que representa el significado de la consulta para comparar con los paquetes del catálogo. | Error de "consulta vacía" si el visitante no escribió texto útil. Error de servicio si el proveedor de embeddings falla o supera el tiempo límite. |
| **buscarPaquetesSemanticos** (propuesta: `lib/busqueda/catalogo-semantico.ts`) | El vector de la consulta, un umbral mínimo de similitud y, si aplica, la vertical mencionada para priorizarla. | Una lista de paquetes del catálogo (H-01) ordenados por relevancia semántica, colocando primero los de la vertical correspondiente cuando la consulta la menciona. | Error de consulta si falla la conexión con Supabase/pgvector. Si ningún paquete supera el umbral de similitud, no lanza error: devuelve una lista vacía. |
| **formatearResultadosBusqueda** (propuesta: `lib/busqueda/catalogo-semantico.ts`) | La lista de paquetes devuelta por `buscarPaquetesSemanticos` (con resultados o vacía). | Los paquetes listos para mostrar (con su texto de precio calculado con `textoPrecio` de H-01), o un mensaje claro de "sin resultados" cuando la lista está vacía en vez de mostrar una pantalla en blanco. | Ninguno: siempre devuelve resultados formateados o un aviso claro de "sin resultados". |
