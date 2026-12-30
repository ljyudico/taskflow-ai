# Lighthouse · Bloque D (S8 Frontend)

Última tarea pendiente del plan de Bloque D: medir Lighthouse sobre el build de producción.

## Cómo se corrió

```
npm run build
PORT=3001 npm run start
npx lighthouse http://localhost:3001/catalogo --output=json --chrome-flags="--headless"
```

- Build de producción (`next build`, Turbopack), servido con `next start` en el puerto 3001 (para no chocar con el `next dev` de la sesión en el 3000).
- 3 corridas contra `/catalogo` (la ruta con más contenido: catálogo agrupado por vertical, tarjetas con imágenes de marca).
- Se reporta la mediana de cada categoría/métrica de las 3 corridas.

## Resultado (mediana de 3 corridas)

| Categoría | Mediana |
|---|---|
| Performance | 74 / 100 |
| Accessibility | 95 / 100 |
| Best Practices | 96 / 100 |
| SEO | 100 / 100 |

| Métrica Core Web Vitals | Mediana |
|---|---|
| First Contentful Paint | 0.9 s |
| Largest Contentful Paint | 3.1 s |
| Total Blocking Time | 790 ms |
| Cumulative Layout Shift | 0 |
| Speed Index | 1.5 s |

## Corridas individuales

| Corrida | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS | SI |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 74 | 95 | 96 | 100 | 0.9 s | 3.0 s | 790 ms | 0 | 3.7 s |
| 2 | 71 | 95 | 96 | 100 | 0.9 s | 3.1 s | 1090 ms | 0 | 1.5 s |
| 3 | 75 | 95 | 96 | 100 | 0.8 s | 3.1 s | 770 ms | 0 | 1.0 s |

## Lectura

- **Accessibility (95), Best Practices (96) y SEO (100)** ya están en el rango esperado para una landing/catálogo recién rediseñados; no hay hallazgos que bloqueen el cierre de Bloque D.
- **Performance (mediana 74)** es el punto a vigilar, no a resolver ahora: el LCP (~3.1 s) es el mayor contribuyente — probablemente la imagen hero (`public/imagenes/axioma-isotipo.png`, servida sin optimizar aún por `next/image` en el entorno de prueba local) y el TBT (~790-1090 ms, con variación alta entre corridas, típico de una corrida local sin aislar CPU). No es una regresión de este bloque: es la primera medición que se toma contra el diseño real.
- Variación notable en Speed Index entre corridas (1.0 s a 3.7 s) sugiere ruido de la máquina local más que un problema de la app; por eso se reporta la mediana y no una sola corrida.
- Queda como mejora futura (no bloquea Bloque D): revisar el peso/formato de `axioma-isotipo.png` y considerar `priority`/`sizes` más ajustados si el LCP no mejora en una medición contra un entorno de hosting real.

## Estado

Con esta medición, el plan original de Bloque D (S8 Frontend) queda completo: marca real, 4 estados en catálogo/carrito/pedido, capa de datos en memoria/Supabase, 4 pruebas E2E y esta evaluación de Lighthouse.
