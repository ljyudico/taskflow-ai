# H-09 · Aprobación humana de órdenes de alto valor — flujo y funciones

> Borrador en lenguaje sencillo del flujo propuesto a partir de `docs/backlog.md` y `docs/PRD.md` (depende de `specs/H-03.md` y extiende el ciclo de vida de `lib/pedido/orden.ts`; pendiente de redactar `specs/H-09.md` e implementar `lib/pedido/aprobacion.ts`). No es código, es la explicación de cómo se conecta.

## Diagrama de flujo

Este diagrama muestra solo el **orden en que se llaman las funciones** y qué le pasa cada una a la siguiente. Las ramas de negocio (qué órdenes requieren aprobación humana, transición a aprobada o rechazada con motivo) se detallarán en `specs/H-09.md` — no se repiten aquí.

```mermaid
flowchart LR
  OR["Orden confirmada desde el carrito (H-03)"] --> EI["determinarEstadoInicialOrden (propuesta)"]
  EI --> OP["Orden en estado pendiente de aprobación humana"]
  OP --> RA["resolverAprobacionOrden (propuesta)"]
  DA[Decisión del aprobador humano y motivo opcional] --> RA
  RA --> OZ["Orden aprobada con fecha o rechazada con motivo"]
  OZ --> NT["notificarEstadoOrden (propuesta)"]
  NT --> V[Estado actualizado y notificación al cliente]
```

Para el detalle de los criterios, ver H-09 en `docs/backlog.md` (y `specs/H-09.md` cuando se redacte).

## Qué recibe y qué devuelve cada función

| Función | Qué recibe | Qué devuelve | Errores que puede dar |
|---|---|---|---|
| **determinarEstadoInicialOrden** (propuesta: `lib/pedido/aprobacion.ts`) | Los ítems de la orden construida en H-03. | El estado inicial de la orden: `"pendiente_aprobacion_humana"` si incluye algún paquete del escalón Licencia (alto valor), o `"pendiente_contacto"` para los demás casos. | Ninguno: siempre devuelve un estado inicial válido antes de guardar la orden. |
| **resolverAprobacionOrden** (propuesta: `lib/pedido/aprobacion.ts`) | El identificador de la orden, el usuario aprobador, su decisión (aprobar o rechazar) y el motivo si aplica. | La orden actualizada: como `"aprobada"` con la fecha de aprobación registrada, o como `"rechazada"` conservando el motivo. | Error si la orden no existe, si ya fue resuelta antes (no está pendiente de aprobación), o si quien intenta decidir no tiene permisos de aprobador. |
| **notificarEstadoOrden** (propuesta: `lib/pedido/notificaciones.ts`) | La orden ya resuelta (aprobada o rechazada) y los datos de contacto del cliente. | Confirmación del aviso enviado al cliente indicando el estado actual y, en caso de rechazo, el motivo correspondiente. | Error de entrega si falla el canal de notificación; el fallo se registra sin revertir el estado ya guardado en la orden. |
