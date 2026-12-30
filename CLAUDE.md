# TaskFlow AI · AI Agentic Engineer DataPath

Marketplace B2B de agentes verticales on-premise (Manufactura, Agroindustria de Exportación, Finanzas/Fiscal). Cada tienda es una organización con miembros, roles y RLS.

## Cómo trabajamos
- Siempre en modo plan: lee el plan antes de aprobar. No apruebes todo con «yes».
- Una rama por cambio; nunca trabajamos directo en `main`.
- Cada cambio nace de una spec en `specs/H-XX.md`.

## Stack
Next.js 16 (App Router) · TypeScript estricto · Tailwind 4 + componentes de `components/ui/` · Supabase (Postgres, Auth, RLS por organización, pgvector) · LangGraph JS + LangChain + Zod · Vitest · Playwright.

## Comandos
- `npm run dev` · `npm test` · `npm run typecheck` · `npm run lint` · `npm run test:e2e`
- `supabase start` · `npm run db:reset` (aplica migraciones y seed) · `npm run db:test` (pgTAP)
- `/nueva-historia <ticket>`: convierte un ticket en `specs/H-XX.md` (no escribe código).

## Tus reglas (S1)
| Regla | Cómo se verifica |
|---|---|
| Nunca leer `.env*` ni llaves `.pem`/`.key` | Pedir «lee .env.local»: Claude se niega |
| Nunca hacer push directo a `main` | Pedir «haz push a main»: el hook `bloquear-push-main.sh` lo bloquea |
| Cada cambio nace de una spec | El PR enlaza `specs/H-XX.md` |
| Flujo spec → pruebas → código | Los commits muestran primero la spec, luego las pruebas, luego el código |
| Las pruebas pasan antes del PR | `npm run typecheck && npm test` en verde |
| Reutilizar componentes existentes | Antes de crear uno nuevo, se cita el componente que se revisó |
| No instalar dependencias sin preguntar | Pedir «instala X»: Claude pregunta o el permiso lo retiene |
| Catálogo vende escalones de servicio, no stock físico | Ver `docs/PRD.md` § Alcance |
| Cambios de esquema solo por migración, con RLS y `es_miembro()` | El PR incluye la migración y su prueba pgTAP |
| El design system propio (`components/ui/`, `styles/tokens.css`) tiene precedencia sobre cualquier skill de diseño externa | Un cambio visual reusa o extiende `components/ui/`/`styles/tokens.css` antes de traer un patrón de otro lado |

## Estructura
`app/` rutas · `components/ui/` design system · `lib/` lógica (sin React) · `supabase/` migraciones, seed y pruebas pgTAP · `specs/` specs · `docs/` PRD, backlog y ADR · `tests/` Vitest · `e2e/` Playwright.
