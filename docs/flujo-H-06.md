# H-06 · Asistente de ventas y soporte con herramientas — flujo y funciones

> Borrador en lenguaje sencillo del flujo propuesto a partir de `docs/backlog.md` y `docs/PRD.md` (depende de `specs/H-01.md` y H-05; reutiliza la fábrica de modelos que ya existe en `lib/ia/modelo.ts`; pendiente de redactar `specs/H-06.md` e implementar `lib/asistente/`). No es código, es la explicación de cómo se conecta.

## Diagrama de flujo

Este diagrama muestra solo el **orden en que se llaman las funciones** y qué le pasa cada una a la siguiente. Las ramas de negocio (regla de recomendación de escalón según etapa del cliente, manejo de fallos de herramientas sin inventar cifras, consulta de cumplimiento on-premise) se detallarán en `specs/H-06.md` — no se repiten aquí.

```mermaid
flowchart LR
  M[Mensaje del visitante] --> AS["responderAsistente (propuesta)"]
  MC["modeloDesdeEntorno (lib/ia)"] --> AS
  AS --> HB["buscarCatalogo (usa H-05)"]
  AS --> HP["consultarPrecios (usa H-01)"]
  AS --> HK["consultarCumplimiento (PRD y research)"]
  HB --> RE["recomendarEscalon (propuesta)"]
  HP --> RE
  RE --> V[Respuesta verificada para el visitante]
  HK --> V
```

Para el detalle de los criterios, ver H-06 en `docs/backlog.md` (y `specs/H-06.md` cuando se redacte).

## Qué recibe y qué devuelve cada función

| Función | Qué recibe | Qué devuelve | Errores que puede dar |
|---|---|---|---|
| **modeloDesdeEntorno** (`lib/ia/modelo.ts`) | Las variables de entorno con el proveedor y nombre del modelo configurado (`MODELO_CHAT`) y su clave API. | Una instancia lista del modelo de chat del producto (Gemini u OpenRouter). | Error de configuración si el valor no sigue el formato `proveedor:modelo`, si el proveedor no está soportado o si falta la clave API en `.env.local`. |
| **buscarCatalogo / consultarPrecios / consultarCumplimiento** (propuesta: `lib/asistente/herramientas.ts`) | La consulta del visitante, la vertical o el tema regulatorio/on-premise que necesita verificar el asistente. | Paquetes relevantes del catálogo (vía H-05), precios formateados con `textoPrecio` (H-01, nunca cifras inventadas para Implementación o Licencia) o datos respaldados por `docs/PRD.md` y `docs/research.md`. | Error controlado de herramienta (por ejemplo timeout al consultar el catálogo) que se reporta al asistente para que informe que no pudo completar la acción, sin inventar datos. |
| **recomendarEscalon** (propuesta: `lib/asistente/recomendacion.ts`) | La situación del cliente: primera interacción, cliente recurrente con piloto ya validado, o cliente con licencia vencida o próxima a vencer. | El escalón que corresponde según la regla fija: Sprint de diagnóstico, Implementación, o Licencia y gobernanza. | Ninguno: si no hay información previa del cliente, lo trata como primera interacción y recomienda Sprint de diagnóstico. |
| **responderAsistente** (propuesta: `lib/asistente/agente.ts`) | El mensaje del visitante, el historial de conversación, el modelo de chat y las herramientas registradas. | Una respuesta clara con la recomendación de escalón y datos respaldados exclusivamente en las herramientas consultadas. | Si falla una herramienta o el modelo no responde, devuelve un mensaje claro indicando que no pudo completar la acción en lugar de inventar precios o capacidades. |
