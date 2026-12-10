# H-02 · Carrito de paquetes — flujo y funciones

> Documentación en lenguaje sencillo de lo que ya existe en `lib/carrito/` (ver `specs/H-02.md`, que depende de `specs/H-01.md`). No es código, es la explicación de cómo se conecta.

## Diagrama de flujo

Este diagrama muestra solo el **orden en que se llaman las funciones** y qué le pasa cada una a la siguiente. Las ramas de negocio (cuándo se bloquea un paquete, cuándo se incrementa una línea en vez de duplicarla, cómo se calcula el subtotal) ya están dibujadas con detalle en `specs/H-02.md` — no se repiten aquí.

```mermaid
flowchart LR
  P[Paquete del catálogo] --> AC[agregarAlCarrito]
  AC --> CA[Carrito actualizado]
  CA --> LC[lineasDelCarrito]
  CAT[Catálogo completo] --> LC
  LC --> LN[Líneas: paquete + cantidad + subtotal]
  LN --> TC[totalCarrito]
  TC --> V[Total a mostrar]
```

Para el detalle de cada decisión, ver el diagrama de `specs/H-02.md`.

## Qué recibe y qué devuelve cada función

| Función | Qué recibe | Qué devuelve | Errores que puede dar |
|---|---|---|---|
| **agregarAlCarrito** (`lib/carrito/carrito.ts`) | El carrito actual, el paquete que se quiere agregar, y cuántas unidades (si no se dice, es 1). | Un carrito nuevo con la línea agregada o con la cantidad aumentada. Nunca modifica el carrito que recibió. | Error de "cantidad inválida" si la cantidad no es un número entero mayor que cero (ej. 0, negativo, con decimales, o no-número). Error de "paquete no disponible" si el paquete está marcado como no disponible para esa vertical. |
| **lineasDelCarrito** (`lib/carrito/carrito.ts`) | El carrito actual y la lista completa de paquetes del catálogo. | Una lista de líneas, cada una con los datos del paquete, la cantidad, y el subtotal (un número, o vacío si el escalón no tiene precio fijo). | Error de "paquete no encontrado" si el carrito tiene un paquete que ya no existe en la lista del catálogo que se le pasó. |
| **totalCarrito** (`lib/carrito/carrito.ts`) | La lista de líneas que devolvió `lineasDelCarrito`. | Un solo número: la suma de todos los subtotales que sí tienen precio fijo. Las líneas sin precio fijo (Implementación, Licencia) no se suman. | Ninguno: siempre devuelve un número, incluso si el carrito está vacío (devuelve 0). |
