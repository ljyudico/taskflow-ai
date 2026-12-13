# H-11 · Validación de expediente de exportación (Agroindustria) — flujo y funciones

> Borrador en lenguaje sencillo del flujo propuesto a partir de `docs/backlog.md` y `docs/PRD.md` (depende de H-06; historia propia de la vertical Agroindustria; pendiente de redactar `specs/H-11.md` e implementar `lib/verticales/agroindustria/`). No es código, es la explicación de cómo se conecta.

## Diagrama de flujo

Este diagrama muestra solo el **orden en que se llaman las funciones** y qué le pasa cada una a la siguiente. Las ramas de negocio (qué reglas aplican según destino, cuándo se marca apto vs. no apto, bloqueo por certificado fitosanitario vencido) se detallarán en `specs/H-11.md` — no se repiten aquí.

```mermaid
flowchart LR
  EX[Expediente: lote, certificado fitosanitario y destino] --> OR["obtenerReglasDestino (propuesta)"]
  OR --> RG["Reglas del destino (T-MEC, FDA, SENASICA)"]
  EX --> VE["validarExpedienteExportacion (propuesta)"]
  RG --> VE
  VE --> DT[Hallazgos: requisitos cumplidos, faltantes y vigencias]
  DT --> ER["emitirResultadoExportacion (propuesta)"]
  ER --> V[Dictamen: apto o no apto con aprobación bloqueada]
```

Para el detalle de los criterios, ver H-11 en `docs/backlog.md` (y `specs/H-11.md` cuando se redacte).

## Qué recibe y qué devuelve cada función

| Función | Qué recibe | Qué devuelve | Errores que puede dar |
|---|---|---|---|
| **obtenerReglasDestino** (propuesta: `lib/verticales/agroindustria/reglas.ts`) | El destino de exportación indicado en el expediente (y el tipo de producto/lote). | La lista de requisitos normativos vigentes aplicables a ese destino (T-MEC, FDA, SENASICA). | Error de "destino no soportado" si no hay un conjunto de reglas cargado para el destino solicitado. |
| **validarExpedienteExportacion** (propuesta: `lib/verticales/agroindustria/validacion.ts`) | Los datos del expediente (lote, certificado fitosanitario con su fecha de vigencia y documentos) y las reglas que devolvió `obtenerReglasDestino`. | Un detalle estructurado con los requisitos cumplidos, los documentos o campos faltantes y cualquier documento vencido. | Error de "expediente inválido" si faltan datos básicos indispensables para identificar el lote o evaluar las fechas. |
| **emitirResultadoExportacion** (propuesta: `lib/verticales/agroindustria/validacion.ts`) | El detalle de hallazgos que devolvió `validarExpedienteExportacion`. | El dictamen final: marcado como "apto para exportación" si todo está completo y vigente, o como "no apto" explicando el motivo (por ejemplo certificado fitosanitario vencido) y bloqueando la aprobación automática. | Ninguno: siempre devuelve un dictamen auditable y nunca aprueba automáticamente un expediente con faltantes o certificados vencidos. |
