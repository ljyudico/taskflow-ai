# H-10 · Diagnóstico de causa raíz en línea de producción (Manufactura) — flujo y funciones

> Borrador en lenguaje sencillo del flujo propuesto a partir de `docs/backlog.md` y `docs/PRD.md` (depende de H-06; historia propia de la vertical Manufactura; pendiente de redactar `specs/H-10.md` e implementar `lib/verticales/manufactura/`). No es código, es la explicación de cómo se conecta.

## Diagrama de flujo

Este diagrama muestra solo el **orden en que se llaman las funciones** y qué le pasa cada una a la siguiente. Las ramas de negocio (cómo se detecta telemetría incompleta o corrupta, cómo se diferencia causalidad de correlación simple) se detallarán en `specs/H-10.md` — no se repiten aquí.

```mermaid
flowchart LR
  TL[Telemetría de línea de producción] --> VT["validarTelemetria (propuesta)"]
  VT --> TV[Telemetría verificada]
  TV --> AC["analizarCausaRaiz (propuesta)"]
  AC --> CC[Cadena causal y sensores citados]
  CC --> CR["construirReporteDiagnostico (propuesta)"]
  CR --> V[Diagnóstico explicable para responsable de planta]
```

Para el detalle de los criterios, ver H-10 en `docs/backlog.md` (y `specs/H-10.md` cuando se redacte).

## Qué recibe y qué devuelve cada función

| Función | Qué recibe | Qué devuelve | Errores que puede dar |
|---|---|---|---|
| **validarTelemetria** (propuesta: `lib/verticales/manufactura/telemetria.ts`) | El lote de lecturas de sensores de la línea de producción (identificadores de sensor, marcas de tiempo y valores medidos). | La telemetría limpia y lista para analizar, junto con el resumen de cobertura de sensores. | Error de "telemetría incompleta o corrupta" que indica exactamente qué sensores, campos o ventanas de tiempo faltan o están dañados, para evitar emitir un diagnóstico inventado. |
| **analizarCausaRaiz** (propuesta: `lib/verticales/manufactura/diagnostico.ts`) | La telemetría validada y la descripción de la anomalía reportada en la línea. | Una cadena causal ordenada (del evento origen hasta la anomalía observada), acompañada de los sensores y registros exactos que respaldan cada eslabón. | Error de "evidencia insuficiente" si los datos disponibles no permiten sostener una relación causal confiable. |
| **construirReporteDiagnostico** (propuesta: `lib/verticales/manufactura/diagnostico.ts`) | La cadena causal y las referencias de sensores/datos devueltas por `analizarCausaRaiz`. | Un diagnóstico auditable para el responsable de planta donde puede revisar qué sensores y datos originaron cada conclusión. | Ninguno: siempre formatea el reporte explicable con sus referencias, o el aviso claro de datos faltantes sin inventar causas. |
