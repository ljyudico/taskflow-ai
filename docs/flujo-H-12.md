# H-12 · Detección de anomalías en conciliación fiscal (Finanzas/Fiscal) — flujo y funciones

> Borrador en lenguaje sencillo del flujo propuesto a partir de `docs/backlog.md` y `docs/PRD.md` (depende de H-06; historia propia de la vertical Finanzas/Fiscal; pendiente de redactar `specs/H-12.md` e implementar `lib/verticales/finanzas/`). No es código, es la explicación de cómo se conecta.

## Diagrama de flujo

Este diagrama muestra solo el **orden en que se llaman las funciones** y qué le pasa cada una a la siguiente. Las ramas de negocio (qué regla o umbral marca un descuadre, duplicado o valor fuera de patrón, y cómo se evita repetir un falso positivo ya descartado) se detallarán en `specs/H-12.md` — no se repiten aquí.

```mermaid
flowchart LR
  LT[Lote de movimientos: banco, SAT y libro contable] --> CM["conciliarMovimientos (propuesta)"]
  CM --> CR[Cruces y diferencias detectadas]
  CR --> DA["detectarAnomaliasFiscales (propuesta)"]
  FP[Patrones descartados como falsos positivos] --> DA
  DA --> V[Anomalías con regla o confirmación sin alertas]
  AD[Alerta descartada por el analista] --> RF["registrarFalsoPositivo (propuesta)"]
  RF --> FP
```

Para el detalle de los criterios, ver H-12 en `docs/backlog.md` (y `specs/H-12.md` cuando se redacte).

## Qué recibe y qué devuelve cada función

| Función | Qué recibe | Qué devuelve | Errores que puede dar |
|---|---|---|---|
| **conciliarMovimientos** (propuesta: `lib/verticales/finanzas/conciliacion.ts`) | El lote de movimientos provenientes de banco, SAT y libro contable. | Los movimientos emparejados y las diferencias encontradas (descuadres, duplicados o registros sin contraparte). | Error de "lote inválido" si el lote viene vacío o con registros mal estructurados que impiden cruzar las fuentes. |
| **detectarAnomaliasFiscales** (propuesta: `lib/verticales/finanzas/anomalias.ts`) | Las diferencias que devolvió `conciliarMovimientos`, las reglas/umbrales fiscales vigentes y los patrones ya descartados como falsos positivos. | La lista de movimientos anómalos indicando la regla o umbral exacto que disparó cada alerta, o la confirmación de que la conciliación es correcta sin alertas falsas. | Ninguno: si el lote no tiene anomalías devuelve confirmación limpia; si un patrón ya fue descartado previamente, lo omite para no repetir la alerta. |
| **registrarFalsoPositivo** (propuesta: `lib/verticales/finanzas/retroalimentacion.ts`) | La alerta marcada como falso positivo por el analista, el patrón del movimiento y la nota de corrección. | El registro guardado de la corrección para que `detectarAnomaliasFiscales` no vuelva a alertar ese mismo patrón en la siguiente conciliación. | Error si la alerta indicada no existe o si no se especifica el patrón necesario para reconocerlo en conciliaciones futuras. |
