# Revisión H-11 — Validación de expediente de exportación (Agroindustria)

## Revisión de código (python-reviewer)

**Veredicto:** APROBADO (sin CRÍTICO ni HIGH).

| Hallazgo | Severidad | Estado |
|---|---|---|
| `fechaVencimiento < ahora` trataba el empate exacto (`fechaVencimiento === ahora`) como vigente, contra la letra de la spec ("en el futuro respecto a ahora") | MEDIA | **Corregido** — cambiado a `<=`; test de límite añadido |
| Mensaje de error no es type-safe frente a cambios futuros del schema | BAJA | Sin acción — aceptable para esta historia |
| `errores.ts` mínimo, sin necesidad de `Object.setPrototypeOf` (target ES2022) | BAJA | Sin acción — ya confirmado correcto |

## Revisión adversarial de pruebas (revisor-test)

Alcance: C1-C5 (el agente/modelo y la integración externa quedan fuera, según la spec).

**CRÍTICO:** Ninguno. Los cinco criterios tienen al menos un test que ejercita la lógica real, y las mutaciones mentales obvias (invertir condiciones, invertir `.filter`, cambiar `=== null`) son detectadas.

| Hallazgo | Severidad | Estado |
|---|---|---|
| Ningún test de `documentosFaltantes`/`evaluarExpediente` usaba destino `fda` o `senasica` — esas entradas de `REQUISITOS_POR_DESTINO` nunca se ejercitaban | DUDOSO | **Corregido** — tests añadidos para ambos destinos |
| Límite exacto `fechaVencimiento === ahora` no probado, código usaba `<` estricto (ambiguo frente a la spec) | DUDOSO | **Corregido** — mismo fix que el MEDIUM de `python-reviewer` |
| Faltan variantes adicionales del esquema de entrada (documento vacío, `numero` vacío, campo requerido ausente vs. `null`) | MENOR | Sin acción — riesgo bajo, mismo mecanismo de Zod ya cubierto indirectamente |
| El esquema `ResultadoValidacion` de salida nunca pasa por `.parse()` en los tests | MENOR | Sin acción — los `toEqual` exactos ya detectarían campos de más o de menos |

## Segunda pasada adversarial (2026-12-13)

Revisión complementaria frente a `specs/H-11.md`, `lib/exportacion/expediente.ts` y `tests/exportacion/expediente.test.ts`:

- **Coincidencias confirmadas:** el módulo y sus pruebas unitarias son muy sólidos (todos los tests pasan por `validarShapeExpediente()`), el fix `<` → `<=` en `certificadoVencidoOFaltante` quedó bien cubierto con su test de frontera exacta, y el descarte de los menores de la primera pasada es razonable.
- **Falla abierta (fail-open) si `ahora` es una `Date` inválida — DUDOSO fuerte:** en `lib/exportacion/expediente.ts:68`, `fechaVencimiento <= ahora` compara contra `NaN` cuando `ahora` es `new Date("invalida")`. En JavaScript esa comparación devuelve `false`, por lo que `certificadoVencidoOFaltante` retorna `null` (vigente) y `evaluarExpediente` marca **`apto: true` incluso con un certificado vencido**, contradiciendo Regla 4. Validar `Number.isNaN(ahora.getTime())` evita la aprobación en falso.
- **Mutación sin detectar sobre `"factura_comercial"` en `fda` y `senasica` — DUDOSO / MENOR:** los tests añadidos (`tests/exportacion/expediente.test.ts:61-71`) pasan `documentos: ["factura_comercial"]`. Si se eliminara `"factura_comercial"` de `REQUISITOS_POR_DESTINO.fda` o `.senasica` (`expediente.ts:23-24`), ningún test fallaría (y `evaluarExpediente` tampoco se ejercita con destinos `fda`/`senasica`).
- **Ciclo completo con el agente (`lib/exportacion/agente.ts` + `evals/exportacion.test.ts`) inexistente — CRÍTICO (historia completa):** la lógica pura está cubierta (C1–C5), pero la capa de agente/evals declarada en `specs/H-11.md:120` todavía no existe.
- **Detalles menores no reportados — MENOR:**
  1. `loteId`, `CertificadoFitosanitario.numero` y los elementos de `documentos` usan `z.string().min(1)` sin `.trim()`, aceptando `"   "`.
  2. `evaluarExpediente` prueba la acumulación `certificado_faltante` + `documentos_faltantes`, pero no `certificado_vencido` + `documentos_faltantes`.

## Resumen para decidir (consolidado)

| Hallazgo | Severidad | Estado / Acción sugerida |
|---|---|---|
| Ciclo completo con el agente (`lib/exportacion/agente.ts` y `evals/exportacion.test.ts`) inexistente | CRÍTICO (historia completa) | Implementar agente/herramienta y evals con modelo guionado antes de cerrar H-11 |
| Fail-open en `certificadoVencidoOFaltante` si `ahora` es `Date` inválida (aprueba vencidos) | DUDOSO | Validar `!Number.isNaN(ahora.getTime())` (lanzar error explícito) y agregar test de regresión |
| `"factura_comercial"` no protegida por mutación en `fda`/`senasica` | DUDOSO / MENOR | Pasar `documentos: []` en los tests de `fda`/`senasica` para verificar la lista completa requerida |
| Solo espacios en `loteId`/`numero`/`documentos`, combinación `certificado_vencido` + `documentos_faltantes` y variantes menores de Zod | MENOR | Opcional: agregar `.trim()` y 1 caso combinado |

## Resultado final

134/134 tests passing, `tsc --noEmit` limpio, `eslint .` limpio. La segunda pasada documenta el riesgo fail-open de `ahora` inválida, el hueco de mutación en `fda`/`senasica` y el pendiente de `evals/exportacion.test.ts`.
