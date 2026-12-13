# Bitácora IA

## 2026-12-04 · Lab 1 · Harness de TaskFlow AI (hecho después del Lab 2, para cerrar el gap)

Se armó el harness del agente: `CLAUDE.md` con tabla regla → verificación, `.claude/settings.json` (permisos deny/ask/allow), el hook `bloquear-push-main.sh`, la skill `/nueva-historia` y un mod propio: `detectar-vertical.sh` (hook `UserPromptSubmit`) + `statusline.sh`, que muestran en la línea de estado a qué vertical del marketplace (Manufactura, Agroindustria, Finanzas/Fiscal) se refiere la conversación.

**Nota con/sin harness:** sin el hook `bloquear-push-main.sh`, un `git push origin main` solo generaba una confirmación (`ask` en `settings.json`) que se puede aceptar sin pensar; con el hook, el intento se bloquea con `exit 2` antes de llegar a Git, pase lo que pase con la confirmación. Mismo patrón con `.env*`: sin regla `deny`, Claude podía leer el archivo si se le pedía directamente; con la regla, se niega sin preguntar. El mod no es un guardarraíl (nunca bloquea), solo hace visible en qué parte del negocio está la conversación.

`bash prueba-de-humo-s1.sh`: 13/13 OK. Pendiente de probar a mano dentro de Claude Code: negación de `.env.local`, bloqueo de push a `main`, aparición de `/nueva-historia` en el menú `/`, y el statusline mostrando la vertical detectada.

## 2026-12-04 · Lab 2 · Revisión adversarial del backlog

Se pidió una crítica adversarial (criterio del subagente `revisor-adversarial` del kit) sobre dos historias del backlog, antes de la entrega.

### Crítica 1 — H-06 (Asistente con herramientas)
**Crítica:** el criterio original decía que el asistente debía recomendar "el escalón adecuado". Es un criterio vago: no define qué hace que una recomendación sea adecuada, así que no hay forma objetiva de escribir una prueba contra él.

**Decisión:** aceptada. Se reemplazó C1 por una regla explícita y verificable (primera interacción → Sprint; piloto ya validado → Implementación; licencia por vencer → Licencia y gobernanza).

### Crítica 2 — H-08 (Memoria de preferencias)
**Crítica:** la historia no tenía ningún criterio de aislamiento multi-tenant. Nada impedía (ni probaba) que las preferencias guardadas de una organización se filtraran a un usuario de otra organización, el mismo riesgo que H-04 sí cubre para datos de pedidos.

**Decisión:** aceptada. Se agregó el criterio C4 (error, aislamiento): un usuario de la organización B no puede leer ni usar las preferencias guardadas por la organización A.

### Nota
No se descartó ninguna de las dos críticas: ambas señalaban huecos reales (una vaguedad no verificable y un caso de fuga de datos entre tenants sin cubrir), no falsos positivos.

## 2026-12-13 · Lab 5 · Servidor MCP taskflow-assets y skill /tech-lead-audit

Se construyó `mcp/taskflow-assets/` (servidor MCP de solo lectura, SDK oficial 1.32.2 + Zod) con tres herramientas: `listar_assets`, `leer_sitemap`, `contar_assets_por_tipo` (reto). Registrado en `.mcp.json`. Skill `/tech-lead-audit` en `.claude/skills/tech-lead-audit/SKILL.md`.

**Ahora tú — paso 1 (src/):** ninguna herramienta escribe, borra ni ejecuta comandos (solo `readdirSync`/`readFileSync`/`statSync`). `carpeta: "../app"` se rechaza con `RutaFueraDePublicError`, igual que `"imagenes/../../app"`.

**Ahora tú — paso 4 (/mcp):** se pidió listar solo `imagenes`; la llamada real fue `listar_assets({ carpeta: "imagenes" })`, devolviendo `imagenes/logo-placeholder.webp` (tipo `imagen`).

**Ahora tú — paso 5 (skill):** la `description` del frontmatter sí dice qué hace ("Audita accesibilidad y SEO técnico... y produce un informe con hallazgos") y cuándo usarla ("cuando se pida revisar accesibilidad/SEO de la tienda, antes de un PR que toque app/ o components/, o cuando se mencione 'auditoría de tech lead'").

**Hallazgo adicional (fuera del guion del lab):** al correr la auditoría con el MCP realmente conectado, `listar_assets(".")` devolvía `[]` aunque sí había contenido en `public/` (solo mostraba archivos, no subcarpetas, y `public/` real solo tiene la subcarpeta `imagenes/`). Se corrigió con TDD: ahora incluye las subcarpetas con `tipo: "carpeta"`. Revisado por `security-reviewer` dos veces (servidor completo, y luego el incremento): 0 CRITICO/HIGH en ambas pasadas; 2 MEDIUM corregidos (symlinks dentro de `public/` sin neutralizar → `realpathSync`; error no capturado que podía filtrar rutas internas del servidor → mensaje neutro).

**Ajuste al informe:** la primera versión tenía 2 de 4 hallazgos sin línea real (archivos inexistentes). Se buscaron hallazgos adicionales con línea verificable en el código existente y se encontraron dos: `app/layout.tsx:12` (`<body>` sin enlace "saltar al contenido", WCAG 2.4.1) y `app/api/salud/route.ts:4` (endpoint de healthcheck indexable por falta de `robots.ts`). El informe final tiene 5 hallazgos, 3 con línea real.

**Ahora tú — paso 6 (checkpoint 4, verificación a mano):** abrí `app/layout.tsx:12` y confirmé que el hallazgo es correcto: el `<body>` renderiza `{children}` sin ningún enlace "saltar al contenido" antes.
