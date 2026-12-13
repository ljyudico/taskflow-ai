# H-07 · Supervisor que escala a un humano — flujo y funciones

> Borrador en lenguaje sencillo del flujo propuesto a partir de `docs/backlog.md` y `docs/PRD.md` (depende de H-06; pendiente de redactar `specs/H-07.md` e implementar `lib/supervisor/`). No es código, es la explicación de cómo se conecta.

## Diagrama de flujo

Este diagrama muestra solo el **orden en que se llaman las funciones** y qué le pasa cada una a la siguiente. Las ramas de negocio (qué señales disparan la escalación, qué ocurre si no hay ningún humano disponible) se detallarán en `specs/H-07.md` — no se repiten aquí.

```mermaid
flowchart LR
  CV["Conversación del asistente (H-06)"] --> EV["evaluarEscalacion (propuesta)"]
  EV --> DE[Decisión y motivo de escalación]
  DE --> AN["asignarYNotificarHumano (propuesta)"]
  AN --> RE[Resultado: asesor asignado o sin disponibilidad]
  RE --> MS["mensajeSiguientePaso (propuesta)"]
  MS --> V[Mensaje claro para el visitante]
```

Para el detalle de los criterios, ver H-07 en `docs/backlog.md` (y `specs/H-07.md` cuando se redacte).

## Qué recibe y qué devuelve cada función

| Función | Qué recibe | Qué devuelve | Errores que puede dar |
|---|---|---|---|
| **evaluarEscalacion** (propuesta: `lib/supervisor/escalacion.ts`) | El mensaje actual del visitante y el contexto reciente de la conversación con el asistente (H-06). | Si el caso debe escalarse o no, junto con el motivo detectado (por ejemplo negociación de precio fuera de rango o solicitud de licencia a medida). | Ninguno bloqueante: si no puede clasificar con certeza, conserva el flujo seguro sin dejar al visitante sin respuesta. |
| **asignarYNotificarHumano** (propuesta: `lib/supervisor/escalacion.ts`) | El resumen de la conversación, el motivo de escalación y la disponibilidad actual del equipo humano. | Una confirmación de escalación con canal de contacto y tiempo estimado de respuesta, o un resultado indicando que no hay humano disponible en ese momento. | Error o estado de "sin humano disponible" cuando no hay asesores libres, o error de envío si falla la notificación interna; en ambos casos se pasa al plan alterno de contacto. |
| **mensajeSiguientePaso** (propuesta: `lib/supervisor/escalacion.ts`) | El resultado que devolvió `asignarYNotificarHumano`. | El mensaje para el visitante: tiempo de respuesta y canal de contacto si la escalación fue exitosa, o una invitación clara a dejar sus datos de contacto si no hubo humano disponible. | Ninguno: siempre devuelve un mensaje con el siguiente paso para que el visitante nunca quede sin respuesta. |
