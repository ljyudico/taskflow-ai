# Auditoría Tech Lead · S05 (accesibilidad y SEO técnico)

**MCP `taskflow-assets`:** no disponible en esta sesión todavía — se acaba de registrar en `.mcp.json` y requiere reiniciar Claude Code y aprobarlo en `/mcp` antes de que aparezca conectado. Esta auditoría se hizo con lectura directa de archivos (`Glob`/`Grep`/`Read`).

**Carpetas revisadas:** `app/` (`layout.tsx`, `page.tsx`, `globals.css`, `api/salud/route.ts`), `components/ui/` (`boton.tsx`, `tarjeta.tsx`), `styles/tokens.css`, `next.config.ts`, `public/` (recién creada, solo contiene `imagenes/logo-placeholder.webp`).

## Hallazgos

Nota: dos hallazgos son de **ausencia de archivo** (no hay una línea de código que señalar porque el archivo no existe); se citan igual con su ruta esperada para que sean verificables con un simple `ls`/`find`.

| Prioridad | Categoría | Archivo:línea | Hallazgo | Corrección sugerida |
|---|---|---|---|---|
| Alta | SEO técnico | N/A (no existen) | No hay `public/sitemap.xml` ni `app/sitemap.ts`. Los buscadores no tienen un mapa de las rutas de la tienda. | Crear `app/sitemap.ts` exportando un `MetadataRoute.Sitemap` con las rutas públicas (hoy solo `/`). |
| Alta | SEO técnico | N/A (no existen) | No hay `app/robots.ts` ni `public/robots.txt`. No se declara qué puede indexar un crawler. | Crear `app/robots.ts` permitiendo `/` y referenciando el sitemap. |
| Media | SEO técnico | `app/layout.tsx:4-7` | El objeto `metadata` define `title`/`description` pero no `metadataBase`. Sin esto, Next no puede resolver URLs absolutas para Open Graph/canonical y loguea una advertencia en build. | Agregar `metadataBase: new URL("https://<dominio-de-produccion>")` al mismo objeto `metadata`. |
| Baja | Accesibilidad (preparación) | `public/imagenes/logo-placeholder.webp` | El asset existe pero ningún componente lo usa todavía (no hay `<img>` ni `next/image` en el proyecto), así que no hay una regla de `alt` que auditar hoy. | Cuando se consuma esta imagen (ej. logo en `app/layout.tsx`), usar `next/image` con `alt` descriptivo no vacío. |

## Verificado a mano

- `app/layout.tsx:11` sí declara `<html lang="es">` — no es un hallazgo.
- Contraste calculado (WCAG) para los pares de color usados hoy en `app/page.tsx` (`text-acento`/`text-texto-suave` sobre `bg-fondo`, tokens de `styles/tokens.css:3-12`): ambos superan 4.5:1 en modo claro y oscuro — no es un hallazgo.
- No se encontró ningún `<div>`/`<span>` con `onClick` ni navegación con enlaces (no hay `nav` en el proyecto aún) — reglas de botón real y `aria-current` no aplican todavía porque no existe ese código.

## Fuera de alcance

- Auditoría de rutas que aún no existen (catálogo, carrito) — se repite cuando se implementen.
