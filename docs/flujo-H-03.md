# H-03 · Pedido (solicitud) desde el carrito — flujo y funciones

> Documentación en lenguaje sencillo de lo que ya existe en `lib/pedido/` (ver `specs/H-03.md`, que depende de `specs/H-02.md`). No es código, es la explicación de cómo se conecta.

## Diagrama de flujo

Este diagrama muestra solo el **orden en que se llaman las funciones** y qué le pasa cada una a la siguiente. Las ramas de negocio (qué pasa si el carrito está vacío, cuándo se rechazan datos de contacto inválidos, cómo se congela el snapshot de la orden) ya están dibujadas con detalle en `specs/H-03.md` — no se repiten aquí.

```mermaid
flowchart LR
  LN["Líneas del carrito (H-02)"] --> CO[construirOrden]
  DC[Datos de contacto] --> CO
  CO --> SN["Snapshot de la orden (estado: pendiente de contacto)"]
  SN --> DB["Guardar en Supabase (asigna id y fecha)"]
  DB --> V[Confirmación con id de orden]
```

Para el detalle de cada decisión, ver el diagrama de `specs/H-03.md`.

## Qué recibe y qué devuelve la función

| Función | Qué recibe | Qué devuelve | Errores que puede dar |
|---|---|---|---|
| **construirOrden** (`lib/pedido/orden.ts`) | La lista de líneas del carrito ya resueltas (que devolvió `lineasDelCarrito` en H-02) y los datos de contacto del solicitante (nombre, email y empresa). | El borrador completo (snapshot) de la orden listo para guardar: estado inicial `"pendiente_contacto"`, los datos de contacto, una copia congelada de cada línea (paquete, vertical, escalón, cantidad y subtotal) y el total orientativo calculado con `totalCarrito` (solo suma líneas con precio fijo). No asigna `id` ni fecha de creación porque los genera Supabase al insertar. | Error de "carrito vacío" (`CarritoVacioError`) si no hay ninguna línea en el carrito. Error de "datos de contacto inválidos" (`ContactoInvalidoError`) si falta nombre o empresa (deben tener entre 2 y 120 caracteres) o si el email no tiene formato válido. |
