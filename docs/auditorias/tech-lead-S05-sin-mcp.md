# Auditoría Tech Lead · S05 (accesibilidad y SEO técnico)

**MCP `taskflow-assets`:** no disponible en esta sesión todavía — se acaba de registrar en `.mcp.json` y requiere reiniciar Claude Code y aprobarlo en `/mcp` antes de que aparezca conectado. Esta auditoría se hizo con lectura directa de archivos (`Glob`/`Grep`/`Read`).

**Carpetas revisadas:** `app/` (`layout.tsx`, `page.tsx`, `globals.css`, `api/salud/route.ts`), `components/ui/` (`boton.tsx`, `tarjeta.tsx`), `styles/tokens.css`, `next.config.ts`, `public/` (recién creada, solo contiene `imagenes/logo-placeholder.webp`).

## Hallazgos

Nota: dos de los cinco son de **ausencia de archivo** (no hay una línea de código que señalar porque el archivo no existe); se citan igual con su ruta esperada para que sean verificables con un simple `ls`/`find`. Los otros tres sí anclan a una línea real.

| Prioridad | Categoría | Archivo:línea | Hallazgo | Corrección sugerida |
|---|---|---|---|---|
| Alta | SEO técnico | N/A (no existe) | No hay `public/sitemap.xml` ni `app/sitemap.ts`. Los buscadores no tienen un mapa de las rutas de la tienda. | Crear `app/sitemap.ts` exportando un `MetadataRoute.Sitemap` con las rutas públicas (hoy solo `/`). |
| Media | SEO técnico | `app/api/salud/route.ts:4` | El endpoint de healthcheck (`GET /api/salud`) queda expuesto a crawlers: no existe `app/robots.ts` ni `public/robots.txt` que lo excluya, y una ruta de monitoreo no debería ser indexable. | Crear `app/robots.ts` con `disallow: ["/api"]`, permitiendo el resto, y referenciando el sitemap. |
| Media | SEO técnico | `app/layout.tsx:4-7` | El objeto `metadata` define `title`/`description` pero no `metadataBase`. Sin esto, Next no puede resolver URLs absolutas para Open Graph/canonical y loguea una advertencia en build. | Agregar `metadataBase: new URL("https://<dominio-de-produccion>")` al mismo objeto `metadata`. |
| Baja | Accesibilidad | `app/layout.tsx:12` | El `<body>` renderiza `{children}` directo, sin un enlace "saltar al contenido" antes del futuro header/nav (WCAG 2.4.1 Bypass Blocks). Hoy no se nota porque no hay nav, pero es el lugar donde agregarlo antes de que se sume uno. | Agregar `<a href="#contenido" className="sr-only focus:not-sr-only">Saltar al contenido</a>` antes de `{children}` y `id="contenido"` en el `<main>` de cada página. |
| Baja | Accesibilidad (preparación) | `public/imagenes/logo-placeholder.webp` | El asset existe pero ningún componente lo usa todavía (no hay `<img>` ni `next/image` en el proyecto), así que no hay una regla de `alt` que auditar hoy. | Cuando se consuma esta imagen (ej. logo en `app/layout.tsx`), usar `next/image` con `alt` descriptivo no vacío. |

## Verificado a mano

- `app/layout.tsx:11` sí declara `<html lang="es">` — no es un hallazgo.
- Contraste calculado (WCAG) para los pares de color usados hoy en `app/page.tsx` (`text-acento`/`text-texto-suave` sobre `bg-fondo`, tokens de `styles/tokens.css:3-12`): ambos superan 4.5:1 en modo claro y oscuro — no es un hallazgo.
- No se encontró ningún `<div>`/`<span>` con `onClick` ni navegación con enlaces (no hay `nav` en el proyecto aún) — reglas de botón real y `aria-current` no aplican todavía porque no existe ese código.

## Fuera de alcance

- Auditoría de rutas que aún no existen (catálogo, carrito) — se repite cuando se implementen.
