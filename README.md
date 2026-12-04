# TaskFlow AI · starter

Tu punto de partida del Bootcamp **AI Agentic Engineer** de DataPath. Es un proyecto vacío pero serio: ya trae el stack, la seguridad base, las pruebas y el CI. Lo que falta lo construyes tú, sesión por sesión, con Claude Code.

## Qué trae

| Pieza | Dónde | Para qué |
|---|---|---|
| Next.js 16 (App Router) + TypeScript estricto | `app/`, `tsconfig.json` | La web del producto |
| Tailwind 4 + tokens + componentes base | `styles/tokens.css`, `components/ui/` | Design system (S8) |
| Supabase multi-tenant | `supabase/migrations/` | Organizaciones, miembros, roles y RLS con `es_miembro()`; extensión `vector` activa |
| Pruebas de RLS con pgTAP | `supabase/tests/` | `npm run db:test` |
| LangGraph JS + LangChain + Zod | `lib/ia/` | Modelo del producto elegido por variable de entorno (S10) |
| Vitest y Playwright | `tests/`, `e2e/` | Pruebas de ejemplo que ya pasan |
| `CLAUDE.md` base y `.claude/settings.json` seguro | raíz | Lo completas en S1 |
| Plantillas de spec, PRD y ADR | `specs/`, `docs/` | S2 y S3 |
| CI (lint, typecheck, pruebas) y seguridad (Semgrep CE y gitleaks) | `.github/workflows/` | Desde el primer PR |
| Plantilla de PR con «evidencia del rojo» | `.github/pull_request_template.md` | TDD (S4) |

## Requisitos

- Node.js 22 (`node -v`) y npm.
- Git Bash (Windows) o una terminal de macOS/Linux, con `jq`.
- Docker Desktop y Supabase CLI para la base local (desde S7). Antes de S7 todo funciona con `DATOS_MODO=memoria`.

## Arrancar

```bash
npm ci
cp .env.example .env.local      # completa tus claves; nunca lo subas a git
npm run typecheck && npm test   # deben pasar desde el primer día
npm run dev                     # http://localhost:3000
```

Base de datos local (desde S7):

```bash
supabase start      # imprime la URL y la clave publicable para .env.local
npm run db:reset    # migraciones + datos de prueba
npm run db:test     # pruebas de RLS (pgTAP)
```

E2E (una vez: `npx playwright install chromium`):

```bash
npm run test:e2e
```

## Modelo del producto: gratis

El chat y el agente de TaskFlow AI llaman a un modelo que eliges con `MODELO_CHAT`:

| Valor | Proveedor | Clave |
|---|---|---|
| `google-genai:gemini-3.5-flash-lite` | Gemini, plan gratuito de Google AI Studio | `GOOGLE_API_KEY` |
| `google-genai:gemini-3.6-flash` | Alternativa: Gemini Flash, más capaz y con menos cuota gratuita | `GOOGLE_API_KEY` |
| `openrouter:<modelo>:free` | Modelos gratuitos de OpenRouter | `OPENROUTER_API_KEY` |

Cambiar de modelo no cambia código. Tu cuenta de Claude (la que usa Claude Code) no da API key y no se usa en el producto. Las pruebas usan modelos falsos: nunca gastan cuota.

## Reglas

Están en `CLAUDE.md`. Las más importantes: cada cambio nace de una spec, pruebas primero, RLS siempre, nada de secretos en el chat ni en git, y nada entra a `main` sin PR.
