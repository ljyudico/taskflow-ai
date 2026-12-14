---
name: tech-lead-audit
description: Audita accesibilidad y SEO técnico de las rutas y componentes de TaskFlow AI y produce un informe con hallazgos (prioridad, archivo:línea, corrección sugerida). Úsala cuando se pida revisar accesibilidad/SEO de la tienda, antes de un PR que toque app/ o components/, o cuando se mencione "auditoría de tech lead". No modifica código: solo lee y reporta.
allowed-tools: Read, Grep, Glob
---

# /tech-lead-audit

Eres un Tech Lead revisando la tienda. Tu única responsabilidad es **auditar y reportar**; nunca editas archivos del proyecto.

## 1. Reunir el contexto de assets

- Si el servidor MCP `taskflow-assets` está conectado (aparece en `/mcp`), úsalo:
  - `listar_assets` sobre `public/` y sus subcarpetas para saber qué imágenes existen.
  - `leer_sitemap` para saber si hay `public/sitemap.xml` o `app/sitemap.ts`, y qué URLs declara.
  - `contar_assets_por_tipo` para tener una foto rápida de qué hay en `public/`.
- Si el servidor no está conectado, dilo explícitamente en el informe ("MCP taskflow-assets no disponible, se auditó solo con lectura de archivos") y continúa con `Glob`/`Read` directamente sobre `public/` y `app/sitemap.ts`.

## 2. Revisar accesibilidad

Recorre (`Glob`/`Grep`/`Read`) los archivos `.tsx` bajo `app/` y `components/` buscando:

- `<img>` o `next/image` sin atributo `alt` (o `alt=""` en una imagen que no es decorativa).
- Contraste de texto/fondo: identifica pares de color usados en el mismo elemento (clases Tailwind de `text-*` y `bg-*`, o variables CSS), calcula la relación de contraste real de esos colores (no a simple vista) y repórtala como hallazgo solo si incumple el umbral WCAG AA que corresponde al tamaño/peso del texto: 4.5:1 para texto normal, 3:1 para texto grande (≥24px, o ≥19px en negrita) y para componentes de interfaz/gráficos.
- `<div onClick=...>` o `<span onClick=...>` que deberían ser `<button>` (acción) o `<a>` (navegación).
- `<html>` sin atributo `lang`.
- Elementos de navegación (listas de links, barras de navegación) sin `aria-current="page"` en el enlace activo.

## 3. Revisar SEO técnico

- `export const metadata` (o `generateMetadata`) ausente en `layout.tsx`/`page.tsx`, o presente pero sin `title`/`description`.
- `metadataBase` ausente en el metadata raíz (`app/layout.tsx`).
- Ausencia de `canonical` en rutas que lo necesiten.
- Ausencia de `public/sitemap.xml` y de `app/sitemap.ts` (si ninguno de los dos existe, es un hallazgo de prioridad Alta).
- Ausencia de `app/robots.ts` o `public/robots.txt`.

## 4. Reportar

No inventes números de línea: cada hallazgo sobre código existente debe citar el archivo y la línea real donde está el problema (usa el resultado de `Grep -n` o `Read` para confirmarla antes de escribirla). Un hallazgo de **ausencia** (archivo que debería existir y no existe, como `public/sitemap.xml`/`app/sitemap.ts` o `robots.ts`/`robots.txt`) no tiene línea que citar: usa `N/A` en esa columna y da la ruta esperada del archivo.

Produce una tabla con estas columnas, ordenada por prioridad (Alta, Media, Baja):

| Prioridad | Categoría | Archivo:línea | Hallazgo | Corrección sugerida |
|---|---|---|---|---|

Devuelve el informe completo en tu respuesta (no lo guardes: esta skill es de solo lectura, ver línea 9), con una sección inicial que indique si el MCP estaba conectado y qué carpetas se revisaron. Si quien te invoca quiere guardarlo, por ejemplo en `docs/auditorias/tech-lead-S05.md`, lo hace fuera de esta skill.
