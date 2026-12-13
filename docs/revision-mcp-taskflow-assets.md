# Revisión · servidor MCP `taskflow-assets` (Lab 5)

## Alcance
`mcp/taskflow-assets/` (servidor MCP de solo lectura, 3 herramientas: `listar_assets`, `leer_sitemap`, `contar_assets_por_tipo`) y `.claude/skills/tech-lead-audit/SKILL.md`.

## security-reviewer

| Severidad | Hallazgo | Acción |
|---|---|---|
| MEDIUM | `resolverDentroDePublic` (src/assets.ts) solo validaba la ruta léxicamente; un symlink dentro de `public/` apuntando fuera no se detectaba. | Corregido: se agregó una segunda comprobación con `realpathSync` sobre la ruta ya resuelta, comparada contra la raíz real de `public/`. Prueba agregada en `tests/assets.test.ts` (crea un junction temporal y verifica el rechazo). |
| MEDIUM | Un error no capturado (p. ej. por un carácter inválido en `carpeta`) se propagaba tal cual al cliente MCP, pudiendo filtrar rutas absolutas del servidor. | Corregido: `src/index.ts` agrega un catch genérico que normaliza cualquier error no esperado a un mensaje neutro y lo loguea con `console.error` (nunca al cliente). |
| LOW | Falta prueba explícita para rutas absolutas/UNC de Windows como argumento de `carpeta`. | No aplicado — no se detectó bypass real, solo falta de cobertura; queda anotado aquí para una futura ronda. |
| LOW | `listarAssets` hace `readdirSync` completo antes de aplicar el límite. | No aplicado — costo aceptable para el tamaño de un árbol de assets de sitio web; no es una vulnerabilidad. |
| LOW | `TASKFLOW_ROOT` sin validación de existencia al arrancar (podía operar silenciosamente sobre el cwd). | Corregido: el servidor valida al arrancar que `<TASKFLOW_ROOT>/public` exista y sea un directorio; si no, loguea a stderr y sale con código 1. |

Sin hallazgos CRÍTICO ni HIGH. Confirmado: ninguna herramienta escribe, borra o ejecuta comandos; `leer_sitemap` no toma input de usuario (no hay vector de traversal ahí); `TASKFLOW_ROOT` es configuración de proceso local, no llega del cliente MCP.

## Resultado
9/9 pruebas del subproyecto en verde tras los fixes (`npm test` dentro de `mcp/taskflow-assets/`), `npm run build` sin errores de tipos. Suite raíz del proyecto (153/153) y `typecheck`/`lint` sin regresión.

## Hallazgo funcional posterior (auditoría con MCP conectado, `/tech-lead-audit`)

Al correr la auditoría con el servidor realmente conectado en `/mcp` (ver `docs/auditorias/tech-lead-S05.md`), se detectó que `listar_assets(carpeta: ".")` devolvía `[]` aunque `public/` sí tiene contenido (`contar_assets_por_tipo` contaba 1 imagen): la herramienta filtraba solo archivos (`entrada.isFile()`), ignorando subcarpetas, y la real `public/` del proyecto solo tiene una subcarpeta (`imagenes/`), sin archivos sueltos en la raíz.

**Fix (TDD):** `listarAssets` ahora incluye también las entradas de tipo carpeta con `{ ruta, tipo: "carpeta" }` (src/assets.ts), sin volverse recursiva. Prueba nueva: "incluye las subcarpetas en el resultado, con tipo 'carpeta'" (tests/assets.test.ts) — confirmado RED antes del fix, GREEN después (10/10). Verificado además con una llamada real `tools/call listar_assets {carpeta:".",limite:20}` por stdio: devuelve `{"ruta":"imagenes","tipo":"carpeta"}`.
