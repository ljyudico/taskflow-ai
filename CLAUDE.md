# TaskFlow AI · AI Agentic Engineer DataPath

Tienda multi-tenant (cada tienda es una organización) con catálogo, carrito, pedidos y un agente de ventas y soporte dentro del producto.

## Stack
Next.js 16 (App Router) · TypeScript estricto · Tailwind 4 + componentes de `components/ui/` · Supabase (Postgres, Auth, RLS por organización, pgvector) · LangGraph JS + LangChain + Zod · Vitest · Playwright.

## Comandos
- `npm run dev` · `npm test` · `npm run typecheck` · `npm run lint` · `npm run test:e2e`
- `supabase start` · `npm run db:reset` (aplica migraciones y seed) · `npm run db:test` (pgTAP)

## Reglas de seguridad (vienen con el starter)
- Nunca leas `.env*` (salvo `.env.example`). Las claves solo se usan en el servidor (`lib/env.ts`).
- Cambios de esquema solo por migración. Toda tabla nueva lleva `organizacion_id`, RLS activo y políticas con `es_miembro()`.
- Nunca `git push` a `main`: trabaja en una rama y abre PR.

## Tus reglas (S1)
Nunca leer  '.env' ni llaves '.pem/'.key' | pedir "lee. .env": Claude se niega

## Estructura
`app/` rutas · `components/ui/` design system · `lib/` lógica (sin React) · `supabase/` migraciones, seed y pruebas pgTAP · `specs/` specs · `docs/` PRD, backlog y ADR · `tests/` Vitest · `e2e/` Playwright.
