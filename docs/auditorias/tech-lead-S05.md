# Auditoría Tech Lead · S05 (accesibilidad y SEO técnico) — con MCP

**MCP `taskflow-assets`:** conectado. El contexto de assets se obtuvo con sus herramientas (`contar_assets_por_tipo`, `leer_sitemap`, `listar_assets`), no con lectura directa de `public/`.

**Carpetas revisadas:** `public/` (vía MCP: raíz e `imagenes/`), `app/` (`layout.tsx`, `page.tsx`), `components/ui/` (`boton.tsx`, `tarjeta.tsx`).

**Resultado de las herramientas MCP:**

| Herramienta | Argumentos | Resultado |
|---|---|---|
| `contar_assets_por_tipo` | — | `imagen: 1`, resto `0` |
| `leer_sitemap` | — | `fuente: null`, `contenido: null` (no hay `public/sitemap.xml` ni `app/sitemap.ts`) |
| `listar_assets` | `carpeta: "."` | `[]` |
| `listar_assets` | `carpeta: "imagenes"` | `imagenes/logo-placeholder.webp` (imagen) |

## Hallazgos

Uno de los cinco es de **ausencia de archivo**: no hay línea que citar; se indica la ruta esperada. Los otros cuatro sí anclan a una línea real.

| Prioridad | Categoría | Archivo:línea | Hallazgo | Corrección sugerida |
|---|---|---|---|---|
| Alta | SEO técnico | N/A (no existe) | `leer_sitemap` confirma que no hay `public/sitemap.xml` ni `app/sitemap.ts`. | Crear `app/sitemap.ts` exportando un `MetadataRoute.Sitemap` con las rutas públicas (hoy solo `/`). |
| Media | SEO técnico | `app/api/salud/route.ts:4` | El endpoint de healthcheck (`GET /api/salud`) queda expuesto a crawlers: no existe `app/robots.ts` ni `public/robots.txt` que lo excluya (el conteo MCP de `public/` tampoco tiene ningún `robots.txt`: solo registra 1 imagen). | Crear `app/robots.ts` con `disallow: ["/api"]`, permitiendo el resto, y referenciando el sitemap. |
| Media | SEO técnico | `app/layout.tsx:4-7` | `metadata` define `title`/`description` pero no `metadataBase`. | Agregar `metadataBase: new URL("https://<dominio-de-produccion>")`. |
| Baja | Accesibilidad | `app/layout.tsx:12` | El `<body>` renderiza `{children}` directo, sin un enlace "saltar al contenido" antes del futuro header/nav (WCAG 2.4.1 Bypass Blocks). | Agregar `<a href="#contenido" className="sr-only focus:not-sr-only">Saltar al contenido</a>` antes de `{children}` y `id="contenido"` en el `<main>`. |
| Baja | Accesibilidad (preparación) | `public/imagenes/logo-placeholder.webp` | El asset existe pero ningún `.tsx` usa `<img>` ni `next/image`. | Al consumirlo, usar `next/image` con `alt` descriptivo no vacío. |

## Verificado a mano

- `app/layout.tsx:11` declara `<html lang="es">` — no es hallazgo.
- Contraste de `text-acento`/`text-texto-suave` sobre `bg-fondo` (`app/page.tsx:16,18,25`) ya se calculó en la auditoría previa (>4.5:1); el código no cambió.
- Sin `<div>`/`<span>` con `onClick` ni `<nav>` — reglas de botón real y `aria-current` aún no aplican.

## Comparación con la auditoría sin MCP (`tech-lead-S05-sin-mcp.md`)

| Aspecto | Sin MCP (Glob/Read) | Con MCP |
|---|---|---|
| Hallazgos | 5 (1 Alta, 2 Media, 2 Baja), 3 con línea real | Los mismos 5, misma prioridad |
| Sitemap | Inferido de que `Glob` no encontró archivos | Confirmado por herramienta dedicada (`fuente: null`) |
| Inventario de `public/` | Lista de archivos de `Glob` | Conteo por tipo + listado por carpeta |
| Pasos para obtener el contexto | Varios `Glob` sobre rutas adivinadas | 3 llamadas de herramientas con contrato fijo |

**Conclusión:** el MCP no cambia los hallazgos (el código es el mismo); aporta un contexto de assets más estructurado y reproducible.

**Observación sobre el propio MCP (corregida):** `listar_assets` no era recursivo y no mostraba subcarpetas: con `carpeta: "."` devolvía `[]` aunque `contar_assets_por_tipo` sí contaba 1 imagen. Se corrigió en `mcp/taskflow-assets/src/assets.ts`: ahora `listar_assets(".")` incluye las subcarpetas con `tipo: "carpeta"` (ej. `{ "ruta": "imagenes", "tipo": "carpeta" }`), sin volverse recursivo (sigue mostrando solo un nivel). Prueba agregada en `tests/assets.test.ts`. Verificado con una llamada MCP real: ver `docs/revision-mcp-taskflow-assets.md`.

## Fuera de alcance

- Rutas que aún no existen (catálogo, carrito): se auditan cuando se implementen.
