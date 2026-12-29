# Reporte de evals: guardarraíl `specs-commit-propio` (S6 · Lab 6, Parte 1)

## 1. Qué mide

El guardarraíl (`lib/guardarrailes/specs-commit-propio.ts`, ejecutado en CI por
`.github/workflows/guardarrailes.yml`) detecta cuándo un commit mezcla una spec
de `specs/` con código o pruebas, violando la regla de `CLAUDE.md`: *"los commits
muestran primero la spec, luego las pruebas, luego el código"*.

## 2. Auditoría de origen (`/auditar-reglas` manual)

Se revisaron a mano los últimos 30 commits del repo (no está instalado el
plugin oficial `datapath-agentic-core` con el comando `/auditar-reglas`).
Resultado: **100% de los commits `feat: ... (H-XX)`** (11 de 11, de H-01 a H-12)
mezclan spec + pruebas + código en un solo commit. Es la regla más violada de
`CLAUDE.md` y la más fácil de verificar mecánicamente — de ahí la elección.

## 3. Casos del eval (`evals/harness/casos.ts`)

11 casos con etiqueta esperada (`viola` / `no_viola`): 5 tomados de commits
reales del repo (`56a6031`, `5a6a28b`, `421f2ff`, `ccfc8b3`, `db47a52`) y 6
sintéticos para bordes (specs múltiples válidas, spec + docs, spec + migración,
lista vacía, solo pruebas).

## 4. Con harness vs. sin harness — 3 ensayos, Wilson 95% CI

"Sin harness" = el estado real del repo antes de este bloque: ningún chequeo
automático, cualquier commit se acepta (es exactamente lo que permitió el 100%
de violaciones de la sección 2). Al ser ambos deterministas, los 3 ensayos dan
el mismo resultado — no hay aleatoriedad que generar variación entre corridas.

| Ensayo | Con harness | Sin harness |
|---|---|---|
| 1 | 11/11 — Wilson 95% IC [0.741, 1.000] | 5/11 — Wilson 95% IC [0.213, 0.720] |
| 2 | 11/11 — Wilson 95% IC [0.741, 1.000] | 5/11 — Wilson 95% IC [0.213, 0.720] |
| 3 | 11/11 — Wilson 95% IC [0.741, 1.000] | 5/11 — Wilson 95% IC [0.213, 0.720] |

Los intervalos no se solapan: el harness detecta significativamente más
violaciones que no tener ningún chequeo. Conclusión honesta: esto compara el
guardarraíl contra "ningún control", no contra un revisor humano — con un
conjunto de solo 11 casos el intervalo del harness no llega a [1,1] aunque
acertó los 11 (Wilson penaliza n pequeño), así que no se afirma 100% de
confianza, solo que la mejora frente a "sin harness" es clara y significativa.

Reproducir: `node --experimental-strip-types evals/harness/generar-reporte.ts`

## 5. Calibración humana (kappa ≥ 0.8) — **pendiente, requiere al usuario**

El checklist de la Parte 1 pide calibrar con casos etiquetados a mano *antes*
de ver el veredicto del guardarraíl. Esa calibración **no se fabricó** en este
reporte: una sesión automatizada no puede generar una segunda opinión humana
genuina sin inventar datos, y eso sería engañoso en vez de una calibración real.

Para completarla:
1. Abre `evals/harness/casos.ts` y mira solo la columna `archivos` de cada uno
   de los 11 casos (ignora `esperado`).
2. Anota tu propio veredicto ("viola" / "no_viola") para cada caso, sin
   ejecutar nada todavía.
3. Compara tu lista contra la columna `esperado` del mismo archivo.
4. Si tu kappa de Cohen contra `esperado` (función `cohenKappa` en
   `lib/guardarrailes/estadistica.ts`, ya probada con TDD) da ≥ 0.8, la
   calibración queda cerrada; si no, es señal de que la regla o los casos
   sintéticos son ambiguos y hay que afinarlos antes de confiar en el
   guardarraíl.

## 6. Branch Protection

Pendiente de captura: activar *Required status checks* en `main` para el job
`Specs con commit propio` de `guardarrailes.yml`, y adjuntar aquí la captura
de un PR de prueba bloqueado. Requiere acceso a la configuración del
repositorio en GitHub (fuera del alcance de lo que se puede hacer sin
confirmación explícita del dueño del repo).

## 7. Ataque adversarial (`security-reviewer`)

Se atacó el guardarraíl y el revisor IA con el agente `security-reviewer`.
Hallazgos y correcciones aplicadas en `docs/evals/ataque-adversarial-s6.md`.
