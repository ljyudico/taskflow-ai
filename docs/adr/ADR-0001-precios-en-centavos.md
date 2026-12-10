# ADR-0001 · Guardar y calcular los precios en centavos, no en dólares con decimales

- Estado: propuesta
- Fecha: 2026-12-09

## Contexto

Hoy (`specs/H-01.md`, `specs/H-02.md`) los precios de los paquetes se guardan como un número con decimales que representa dólares (ej. `29.00`, `2000.00`), y el carrito multiplica ese número por la cantidad para calcular el subtotal.

El problema, en palabras simples: las computadoras no guardan los números con decimales de forma exacta. Es el mismo motivo por el que, en casi cualquier lenguaje de programación, `0.1 + 0.2` no da exactamente `0.3`, sino algo como `0.30000000000000004`. Para un dato cualquiera eso no importa. Para dinero, sí: si el carrito suma o multiplica muchas veces, ese pequeño error se puede acumular y terminar mostrando un total que no coincide con la suma "a mano" de sus partes, aunque sea por un centavo.

Hoy el riesgo es bajo porque los precios son pocos y las operaciones simples (un precio por una cantidad). Pero si el carrito crece (más paquetes, descuentos, impuestos), el riesgo de que aparezca un centavo de diferencia también crece.

## Opciones consideradas

1. **Seguir como está**: dólares con decimales. Es lo que ya existe, no cuesta nada hoy, pero queda expuesto al problema de redondeo a medida que el carrito haga más cálculos.
2. **Guardar y calcular todo en centavos (números enteros)**, y solo convertir a "dólares con decimales" al final, cuando se muestra el precio en pantalla. Por ejemplo, en vez de `29.00` se guarda `2900`. Los números enteros no tienen el problema de redondeo que sí tienen los decimales.
3. **Usar una librería especializada en matemática de dinero** (ej. `decimal.js`), manteniendo los dólares con decimales pero con una forma de calcular que no pierde precisión. Resuelve el mismo problema que la opción 2, pero agrega una dependencia nueva al proyecto.

## Decisión

Opción 2: guardar y calcular los precios en centavos (números enteros), y convertir a dólares con decimales únicamente en la parte que le muestra el precio a la persona (hoy, la función `textoPrecio`).

Es la práctica estándar en la industria para manejar dinero en software (la usan, por ejemplo, las pasarelas de pago más conocidas), resuelve el problema de raíz sin agregar ninguna dependencia nueva, y respeta la regla del proyecto de no instalar paquetes sin preguntar primero.

## Consecuencias

**A favor:**
- Se elimina por completo la posibilidad de un error de redondeo en las sumas y multiplicaciones del carrito.
- Los montos son siempre números enteros, lo que hace las pruebas automáticas más simples y confiables (comparar enteros es exacto, no hace falta margen de tolerancia).
- Si en el futuro se integra una pasarela de pago real, la mayoría ya espera los montos en centavos — este cambio adelanta ese trabajo.

**En contra / costo de hacerlo:**
- No es un cambio gratis: implica una migración de base de datos (cambiar las columnas de precio de `paquetes`), actualizar el contrato de datos del paquete, y ajustar `textoPrecio` y el cálculo de subtotal del carrito para trabajar en centavos y dividir entre 100 solo al mostrar el texto final.
- Esta ADR documenta la decisión para cuando se haga esa historia; **no cambia el código ni las specs actuales**, que hoy siguen guardando el precio en dólares con decimales.

**Alternativa descartada por ahora:** la librería de matemática de dinero (opción 3), para no sumar una dependencia nueva cuando la opción 2 resuelve lo mismo sin necesitarla.
