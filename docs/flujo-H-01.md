# H-01 · Catálogo de paquetes — flujo y funciones

> Documentación en lenguaje sencillo de lo que ya existe en `lib/catalogo/` (ver `specs/H-01.md`). No es código, es la explicación de cómo se conecta.

## Diagrama de flujo

Este diagrama muestra solo el **orden en que se llama la función**. Las ramas de negocio (qué pasa si el paquete no está disponible, cómo se decide si se muestra un precio o "cotización según alcance") ya están dibujadas con detalle en `specs/H-01.md` — no se repiten aquí.

```mermaid
flowchart LR
  P[Paquete del catálogo] --> TP[textoPrecio]
  TP --> V[Texto de precio para mostrar]
```

Para el detalle de cada decisión, ver el diagrama de `specs/H-01.md`.

## Qué recibe y qué devuelve la función

| Función | Qué recibe | Qué devuelve | Errores que puede dar |
|---|---|---|---|
| **textoPrecio** (`lib/catalogo/texto-precio.ts`) | Los datos de precio de un paquete: su escalón, el precio mínimo y máximo (o vacíos), y la moneda. | El texto que se muestra en el catálogo: el rango de precio formateado, o la frase "Cotización según alcance". | Ninguno: siempre devuelve un texto, nunca falla. Si los datos vienen incompletos, cae a "Cotización según alcance" en vez de mostrar un hueco. |
