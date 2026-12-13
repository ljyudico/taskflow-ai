# H-08 · Memoria de preferencias del cliente — flujo y funciones

> Borrador en lenguaje sencillo del flujo propuesto a partir de `docs/backlog.md` y `docs/PRD.md` (depende de H-04 y H-06; pendiente de redactar `specs/H-08.md` e implementar `lib/memoria/`). No es código, es la explicación de cómo se conecta.

## Diagrama de flujo

Este diagrama muestra solo el **orden en que se llaman las funciones** y qué le pasa cada una a la siguiente. Las ramas de negocio (aislamiento estricto por organización mediante RLS, prioridad de una preferencia recién actualizada, borrado bajo solicitud) se detallarán en `specs/H-08.md` — no se repiten aquí.

```mermaid
flowchart LR
  S["Sesión y organización (H-04)"] --> LP["leerPreferencias (propuesta)"]
  LP --> PR[Preferencias guardadas: vertical y escalón]
  PR --> AS["responderAsistente (H-06)"]
  UP[Preferencia nueva o cambiada] --> GP["guardarPreferencias (propuesta)"]
  GP --> PA[Preferencias actualizadas]
  BO[Solicitud de borrar preferencias] --> BP["borrarPreferencias (propuesta)"]
  BP --> CF[Confirmación de borrado]
```

Para el detalle de los criterios, ver H-08 en `docs/backlog.md` (y `specs/H-08.md` cuando se redacte).

## Qué recibe y qué devuelve cada función

| Función | Qué recibe | Qué devuelve | Errores que puede dar |
|---|---|---|---|
| **leerPreferencias** (propuesta: `lib/memoria/preferencias.ts`) | La sesión del usuario autenticado y el identificador de su organización (validado por RLS de H-04). | Las preferencias guardadas del cliente (por ejemplo vertical y escalón de interés), o vacío si aún no ha guardado ninguna. | Error o bloqueo por RLS si se intenta leer preferencias de otra organización (aislamiento multi-tenant): un usuario de la organización B nunca ve ni usa datos de la organización A. |
| **guardarPreferencias** (propuesta: `lib/memoria/preferencias.ts`) | La sesión del usuario, su organización y los nuevos valores de preferencia indicados por el cliente. | Las preferencias ya guardadas y actualizadas para usarse en la siguiente conversación. | Error de validación si la vertical o el escalón no corresponden a valores válidos del catálogo. Rechazo por RLS si la organización no pertenece al usuario autenticado. |
| **borrarPreferencias** (propuesta: `lib/memoria/preferencias.ts`) | La sesión del usuario autenticado y el identificador de su organización. | Una confirmación clara de que las preferencias guardadas fueron eliminadas. | Error de acceso si no hay una sesión autenticada válida. Si no existían preferencias previas, confirma igualmente que no queda ningún dato guardado. |
