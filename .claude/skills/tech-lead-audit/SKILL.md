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
- Contraste de texto/fondo: identifica pares de color usados en el mismo elemento (clases Tailwind de `text-*` y `bg-*`, o variables CSS) y marca como hallazgo cualquier combinación que a simple vista sea menor a 4.5:1 (ej. texto gris claro sobre fondo blanco, texto de color sobre fondo del mismo tono).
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

No inventes números de línea: cada hallazgo debe citar el archivo y la línea real donde está el problema (usa el resultado de `Grep -n` o `Read` para confirmarla antes de escribirla).

Produce una tabla con estas columnas, ordenada por prioridad (Alta, Media, Baja):

| Prioridad | Categoría | Archivo:línea | Hallazgo | Corrección sugerida |
|---|---|---|---|---|

Guarda el informe en `docs/auditorias/tech-lead-S05.md`, con una sección inicial que indique si el MCP estaba conectado y qué carpetas se revisaron.
