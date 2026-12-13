# Revisión H-12 — Detección de anomalías en conciliación fiscal (Finanzas/Fiscal)

## Nota: hallazgo fuera de código durante la revisión

Al revisar el estado del repo se encontró `specs/H-14.md` (un archivo ya versionado desde la historia del starter del bootcamp, no relacionado con H-01..H-12) borrado del working tree sin que nadie de esta sesión lo pidiera — probable efecto colateral de una subtarea con acceso a Bash. Se restauró con `git checkout -- specs/H-14.md` antes de continuar; no se tocó su contenido.

## Revisión de código (python-reviewer)

**Veredicto inicial:** cambios requeridos.

| Hallazgo | Severidad | Estado |
|---|---|---|
| `detectarDescuadres` no verificaba que la referencia apareciera en **más de una fuente** (Regla 1): dos movimientos de la misma fuente con montos distintos se marcaban como descuadre | CRÍTICO/HIGH | **Corregido** — filtro `new Set(fuentes).size < 2` antes de evaluar; test añadido |
| Comentario de `FACTOR_FUERA_DE_PATRON` desalineado con la implementación real (leave-one-out, no promedio del lote completo) | MEDIA | **Corregido** — comentario explícito en el código y en `specs/H-12.md` |
| `detectarFueraDePatron` era O(n²) (filter+reduce dentro del loop) | MEDIA | **Corregido** — precalculado `sumaTotal` una vez, O(n) |
| `specs/H-14.md` borrado en el working tree sin relación con esta historia | — | Investigado y **restaurado** (ver nota arriba) |
| Falta JSDoc en funciones exportadas; clave de duplicados sin comentario | BAJA | Sin acción |

## Revisión adversarial de pruebas (revisor-test)

Alcance: C1-C6 (el agente/modelo y la persistencia de patrones descartados quedan fuera, según la spec). Nota: esta revisión corrió en paralelo contra el código *antes* del fix del HIGH de "más de una fuente"; su hallazgo equivalente (ver abajo) coincide con el de `python-reviewer` y ya estaba corregido al cerrar la historia.

| Hallazgo | Severidad | Estado |
|---|---|---|
| El contenido de `regla` nunca se verificaba (solo `typeof === "string"` en un test, y ningún test en `detectarDuplicados`/`detectarFueraDePatron`), pese a que C1 exige citar la regla/umbral exacto | CRÍTICO | **Corregido** — tests ahora verifican contenido (`toContain` del umbral/fuente) en los tres detectores |
| `detectarDescuadres` no verificaba "más de una fuente"; el test con ese nombre usaba referencias distintas, no la misma referencia en una sola fuente | CRÍTICO | **Corregido** — mismo fix que `python-reviewer`, test específico añadido |
| Reinterpretación silenciosa: la spec reduce el alcance de C1 (citar `regla`) solo al caso de descuadre, sin nota explícita frente al C1 más amplio del backlog | CRÍTICO (relacionado) | **Corregido** — nota explícita añadida en `specs/H-12.md` C1 aclarando que `regla` aplica a los tres tipos |
| `detectarFueraDePatron` usa "promedio del resto" mientras el contrato decía "promedio del lote", sin documentar la divergencia como decisión deliberada | DUDOSO | **Corregido** — documentado en spec Regla 3 y en comentario del código |
| Fixtures de `Anomalia`/`PatronDescartado` en tests de `filtrarAnomaliasDescartadas` no pasaban por `.parse()` de Zod | DUDOSO | **Corregido** — ahora construidas vía `Anomalia.parse()`/`PatronDescartado.parse()` |
| Test "combina las tres detecciones" usaba `toContain` en vez del arreglo completo | DUDOSO | **Corregido** — ahora verifica el conjunto exacto `movimientoId:tipo` |
| Falta caso límite exacto (`monto === umbral`) y lote de tamaño 1 en `detectarFueraDePatron` | MENOR | Sin acción — riesgo bajo |
| `validarLote` no prueba campos vacíos (`id`/`referencia`) del esquema completo | MENOR | Sin acción — no lo exige el criterio literal |

## Resultado final

153/153 tests passing, `tsc --noEmit` limpio, `eslint .` limpio.
