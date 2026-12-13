# Fixes de Prioridad 1 (lista priorizada de las 12 revisiones adversariales H-01..H-12)

Rama `fix/adversarial-prioridad-1`. Los 6 ítems de Prioridad 1 (bugs reales y contradicción de spec), con TDD cuando aplica, revisados por `python-reviewer` y `security-reviewer` en paralelo.

## Los 6 fixes

| # | Historia | Qué estaba mal | Fix |
|---|---|---|---|
| 1 | H-04 vs H-01 | `specs/H-04.md` Regla 1 ("toda tabla lleva `organizacion_id` y RLS") contradecía la decisión explícita de `specs/H-01.md` de que `paquetes` es catálogo global sin RLS multi-tenant. | Se agregó la excepción explícita a la Regla 1 de H-04. Solo spec, sin código. |
| 2 | H-11 | `certificadoVencidoOFaltante` (`lib/exportacion/expediente.ts`) hacía fail-open: si `ahora` era un `Date` inválido, `fechaVencimiento <= ahora` daba `false` por `NaN` y aprobaba certificados vencidos. | Valida `Number.isNaN(ahora.getTime())` al inicio y lanza `ExpedienteInvalidoError`. Test nuevo (RED→GREEN). |
| 3 | H-12 | `detectarDescuadres` (`lib/conciliacion/anomalias.ts`) podía generar un falso descuadre por ruido de punto flotante (`100.01 - 100 !== 0.01` exacto en IEEE-754). | Compara en centavos enteros (`Math.round(x * 100)`). Test nuevo (RED→GREEN). |
| 4 | H-06 | `recomendarEscalon` (`lib/asistente/recomendacion.ts`) no validaba `situacion` en runtime pese a tener un schema Zod definido; un valor fuera de enum (de un agente/LLM) devolvía `undefined`. | Valida con `SituacionCliente.safeParse()`, cae a `primera_interaccion` si falla. Test nuevo (RED→GREEN). |
| 5 | H-07 | `SenalesConversacion` (`lib/supervisor/escalacion.ts`) no validaba `desde <= hasta` en `rangoPermitidoUSD`; un rango invertido (de un LLM) causaba escalación casi perpetua. | `.refine()` que rechaza `desde > hasta`. Test nuevo (RED→GREEN). |
| 6 | H-05 | `UMBRAL_SIMILITUD` (`lib/busqueda/catalogo-semantico.ts`) existía como constante pero ninguna función del archivo lo aplicaba. | Se agregó `filtrarPorUmbral(candidatos, umbral = UMBRAL_SIMILITUD)`. Test nuevo (RED→GREEN). **Ver nota de alcance abajo.** |

## Revisión y hallazgos aplicados

`python-reviewer` y `security-reviewer` corrieron en paralelo sobre los 5 fixes de código (no revisan specs). Convergieron en:

- **Aplicado (HIGH/MEDIUM):** `recomendarEscalon` caía al fallback en silencio total — ninguna de las dos revisiones lo consideró aceptable, porque un agente emitiendo sistemáticamente valores fuera de enum es una señal de degradación que debía quedar visible. Se agregó `console.warn` con el valor rechazado (sin PII) y dos pruebas: una confirma el warn cuando el valor es inválido, otra confirma que **no** hay warn cuando se llama sin argumento (el default no es una anomalía).
- **Aplicado (MEDIUM, `python-reviewer`):** `TOLERANCIA_DESCUADRE` ahora documenta explícitamente que debe ser múltiplo de 0.01, porque el fix de redondeo a centavos asume esa invariante en silencio.
- **Aplicado (LOW, `python-reviewer`):** test faltante para `rangoPermitidoUSD` con `desde === hasta` (rango de un solo valor, debe aceptarse).

## Pendientes conscientes (no aplicados, con razón)

- **HIGH (`python-reviewer`) — H-05, `filtrarPorUmbral` sin integrar:** el reviewer señaló correctamente que el hallazgo original ("nada aplica el umbral") sigue siendo cierto en la práctica: la función nueva es pura y está probada, pero ningún caller real la invoca todavía porque la pieza que debería llamarla (`buscarPaquetesSemanticos` contra pgvector) no existe — es trabajo de Prioridad 4 (capas impuras), fuera del alcance de este fix puntual. Se deja documentado aquí para no cerrarlo como "resuelto": falta la integración cuando se implemente esa pieza.
- **MEDIUM (`security-reviewer`) — H-07, sin cota superior/razonable en `rangoPermitidoUSD`:** agregar un `.max()` de negocio requiere una decisión de producto (qué rango máximo en USD tiene sentido para el catálogo), no un número inventado por mí. Queda para cuando se defina esa cota.
- **LOW (ambas) — H-11, `ahora` no-`Date` en runtime:** ambas revisiones coinciden en que no es explotable hoy (el único caller interno siempre pasa un `Date` real) y que solo importaría si esta función se expusiera a una frontera externa no tipada. No se aplicó.

## Verificación

163/163 pruebas, `typecheck` y `lint` limpios (`npm test -- --run && npm run typecheck && npm run lint`).
