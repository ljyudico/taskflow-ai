# Ataque adversarial al guardarraíl `specs-commit-propio` (S6 · Lab 6, Parte 1)

Se atacó `scripts/guardarrailes/auditar-commits.ts` con el agente
`security-reviewer` (no está instalado el subagente oficial
`revisor-adversarial` del kit `datapath-agentic-core`). Dos hallazgos
CRITICAL, ambos confirmados con repro real y corregidos antes de cerrar.

## CRITICAL 1 — los merge commits nunca se auditaban

`git diff-tree --no-commit-id --name-only -r <sha>` sin bandera adicional
devuelve **vacío** para un merge commit, sin importar qué cambie. Repro:
fusionar dos ramas y luego `git commit --amend` sobre el merge agregando a
mano una combinación de `specs/` + `lib/` directamente en la resolución —
`diff-tree` normal no veía nada; el guardarraíl pasaba con `ok: true` pese a
mezclar spec y código justo en el commit de merge.

**Primer intento de fix (`-m`, sugerido por el agente) — descartado.** `-m`
muestra el diff de la rama completa contra cada padre por separado. Probado
contra los merges reales de este mismo repo (`5e1c012`, `9096bb3`): marcaba
como "violación" el merge de **cualquier** rama sana de varios commits,
porque el diff contra `main` abarca todo lo que la rama tocó (spec en un
commit, código en otro — exactamente el patrón correcto que se quiere
permitir). 82 y 23 archivos "violando" respectivamente, puro falso positivo.

**Fix aplicado: `--cc` (combined diff) en vez de `-m`.** Muestra solo el
contenido que **no se explica por ningún padre por sí solo** — exactamente la
resolución manual del merge, nada de lo que la rama ya traía. Verificado:
- Contra los merges reales `5e1c012`/`9096bb3`: 0 archivos (sin falsos
  positivos, confirmado antes y después del fix).
- Contra el escenario de ataque (merge amendado con spec+código inyectados
  en la resolución): detecta ambos archivos inyectados correctamente.

## CRITICAL 2 — nombres de archivo no-ASCII evadían la regex

Con `core.quotePath=true` (default de git), una ruta con tilde/ñ (muy
probable en specs en español) sale de `--name-only` citada y escapada en
octal, ej. `"specs/plan-\303\261o.md"` — una cadena que no matchea
`/^specs\//` porque empieza con `"`. Repro confirmado con
`specs/plan-ño.md`: el archivo caía fuera del patrón y el commit se
reportaba limpio pese a mezclar esa spec con código real.

**Fix aplicado:** `-z` en `diff-tree` (y en `auditar-migraciones.ts`), que
separa las rutas por NUL sin citar ni escapar, parseando por `\0` en vez de
`\n`. Verificado con el mismo archivo `specs/plan-ño.md`: ahora se reporta
`specs/plan-ño.md` como ruta UTF-8 sin comillas, cae dentro del regex y el
commit se marca correctamente como violación.

## Otros hallazgos (no bloquean, documentados)

- **MEDIUM (squash merge en `main`):** si el repo permite "Squash and merge",
  el merge a `main` colapsa todo el historial validado en un commit, con lo
  que la separación spec→pruebas→código que el guardarraíl certificó en el
  PR se pierde en `main`. El guardarraíl garantiza la higiene del PR, no la
  de `main` después de un squash. Pendiente de decisión: forzar "Rebase and
  merge" o "Merge commit" como únicas estrategias permitidas en la
  configuración de GitHub (fuera del alcance de un cambio de código).
- **Descartado:** inyección de comandos vía `execFileSync` (usa forma de
  array, nunca `shell: true`) e inyección vía `${{ github.base_ref }}` en un
  mapeo `env:` de GitHub Actions (no es texto de `run:`, no hay
  reinterpretación de shell ahí).

## Revisión del revisor IA (`scripts/revisor-ia/revisar-pr.ts`)

Se atacó también el revisor IA no bloqueante. Sin hallazgos CRITICAL/HIGH.
Un MEDIUM aceptado como trade-off (`pull_request` sin fork, un colaborador
interno malicioso podría exfiltrar secretos editando el propio script del
revisor — riesgo ya mitigado al no usar `pull_request_target` y al requerir
revisión de cambios en `.github/workflows/` y `scripts/revisor-ia/`), y dos
LOW: diff truncado a 20k caracteres (impacto bajo, el revisor es solo
asesorio) y fallos silenciosos del revisor — corregido cambiando el log de
error a `::warning::` para que aparezca visible en el summary de Actions en
vez de perderse como texto plano.
