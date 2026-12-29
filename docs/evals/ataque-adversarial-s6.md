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

## Segunda ronda — guardarraíl `rls-obligatorio` (reto)

El `security-reviewer` de la primera ronda no cubrió
`lib/guardarrailes/rls-obligatorio.ts` ni `scripts/guardarrailes/auditar-migraciones.ts`
(el reto de la Parte 1). Una segunda ronda sobre esos archivos encontró 2
hallazgos HIGH reales, corregidos, y 1 MEDIUM corregido también.

### HIGH 1 — identificadores entrecomillados evadían la detección por completo

`create table "Pedidos" (...)` (comillas dobles, uso común en Postgres para
mayúsculas o palabras reservadas) no matcheaba el regex original
(`[a-z0-9_.]+`, sin `"`), así que la tabla **ni siquiera se registraba como
creada**: el guardarraíl pasaba con `ok: true` aunque le faltara RLS por
completo. No es un caso raro no cubierto — es un bypass total y silencioso.

**Fix:** el regex de ambos patrones ahora acepta cada parte del identificador
como entrecomillada (`"[^"]+"`, preserva mayúsculas) o simple (se pliega a
minúsculas, como hace Postgres), con partes separadas por punto. Probado con
`create table "Pedidos"` y `create table public."Pedidos"`, con y sin RLS.

### HIGH 2 — `readFileSync` seguía symlinks sin verificar

El pathspec `supabase/migrations/*.sql` de `git diff` filtra correctamente
por ruta (el `*` no cruza `/`, no hay path traversal por ahí), pero no
filtra por *tipo* de archivo. Un PR podía añadir un symlink dentro de
`supabase/migrations/` apuntando a cualquier archivo del runner de CI;
`readFileSync` lo sigue sin avisar y el contenido leído (o un error de
lectura de un archivo enorme/especial) termina reflejado en el log del PR.

**Fix:** antes de leer, se verifica `lstatSync(archivo).isSymbolicLink()` (se
rechaza si es symlink) y que `realpathSync(archivo)` siga dentro de
`supabase/migrations/`. *Nota honesta:* no se pudo reproducir el ataque
completo en esta máquina Windows porque `ln -s` sin privilegio de symlink cae
en una copia de archivo normal, no un symlink real — el runner de CI real
(`ubuntu-latest`) sí crea symlinks reales al hacer checkout, donde
`lstatSync` detecta correctamente este caso; la lógica del fix sigue el
patrón estándar de Node para esto.

### MEDIUM — `cohenKappa` devolvía 1 (no 0/0 indefinido) sin variabilidad

Cuando ningún juez tenía variabilidad en sus etiquetas, el cálculo da
matemáticamente 0/0; devolver `1` ahí presentaba un "acuerdo perfecto" sin
información real como si fuera alta confiabilidad — relevante porque esta
función sostiene la calibración humana pendiente del harness (§5 de
`reporte-harness.md`). **Fix:** ahora devuelve `NaN` en ese caso degenerado.

### Descartado (sin hallazgo)

ReDoS en los regex de `rls-obligatorio.ts` (sin cuantificadores anidados,
costo lineal); path traversal vía el pathspec de git (el `*` no cruza `/`);
inyección de argumentos en `execFileSync` de `auditar-migraciones.ts` (forma
de array, variables de entorno fijas del workflow, no input libre del PR).

## Revisión del revisor IA (`scripts/revisor-ia/revisar-pr.ts`)

Se atacó también el revisor IA no bloqueante. Sin hallazgos CRITICAL/HIGH.

Un MEDIUM que esta primera ronda había aceptado como trade-off — cualquiera
que abre un PR podría editar `scripts/revisor-ia/revisar-pr.ts` en ese mismo
PR para exfiltrar `GOOGLE_API_KEY`/`GH_TOKEN` antes de que el workflow lo
ejecute, porque `actions/checkout` por defecto trae el código del propio
PR — una segunda revisión independiente (`/code-review`) lo marcó de nuevo
como hallazgo `important`, así que "aceptarlo en un doc" no bastaba.
**Corregido:** `revisor-ia.yml` ahora hace `checkout` del commit base del PR
(`github.event.pull_request.base.sha`), nunca del head — el script que
corre siempre viene de `main`, nunca de la versión que trae el PR. El diff
para revisar se sigue obteniendo completo vía `gh pr diff` (API), que no
depende de tener el PR descargado en disco.

**Efecto secundario detectado al correr el CI real (no en la revisión en
sí):** este fix rompió el propio check en este PR, porque es el PR que
*introduce* `scripts/revisor-ia/revisar-pr.ts` por primera vez — al hacer
checkout de la base (`main`, sin el script todavía), el workflow fallaba con
`MODULE_NOT_FOUND`. Es un problema de arranque, no de seguridad: a partir de
que este PR se mergee, todo PR posterior sí tendrá el script en su base y
correrá normalmente, blindado contra la edición. Se agregó un chequeo
`if [ -f ... ]` que omite el paso con un aviso en vez de fallar cuando el
script todavía no existe en la base — solo afecta a este PR bootstrap.

Dos LOW: diff truncado a 20k caracteres (impacto bajo, el revisor es solo
asesorio) y fallos silenciosos del revisor — corregido cambiando el log de
error a `::warning::` para que aparezca visible en el summary de Actions en
vez de perderse como texto plano.

## Tercera ronda — `/code-review medium` antes del merge

Antes de decidir el merge del PR, una revisión independiente adicional
(`/code-review medium`, sobre el diff completo del PR) encontró 2 `important`
más, ambos corregidos:

- **`RE_ENABLE_RLS` no reconocía `alter table ONLY esquema.tabla enable
  ...`** (modismo común, típico de salidas de `pg_dump`): "only" se leía
  como si fuera el nombre de la tabla, así que la tabla real nunca quedaba
  registrada como protegida — el guardarraíl bloqueaba en falso una
  migración legítima. Corregido con un `(?:only\s+)?` opcional en el regex,
  con su prueba.
- **El guardia anti-symlink comparaba con `startsWith(CARPETA_MIGRACIONES)`
  sin separador final**: una carpeta hermana como
  `supabase/migrations-evil/` comparte el mismo prefijo de texto y pasaría
  el check. Corregido agregando el separador de ruta al final de
  `CARPETA_MIGRACIONES` antes de comparar.

El MEDIUM de `revisor-ia.yml` (checkout del head del PR) que la segunda
ronda había aceptado como trade-off también fue el que esta tercera ronda
volvió a marcar como `important` — ver la sección anterior, ya corregido.
