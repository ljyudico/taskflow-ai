# Revisión adversarial — H-07 (Supervisor que escala a un humano)

> Generado por el subagente `revisor-test`. `asignarYNotificarHumano` queda fuera de alcance por instrucción explícita: la spec la asigna a integración/evals cuando se implemente. Complementado con una segunda pasada adversarial el 2026-12-13.

## Hallazgos y qué se hizo

| Hallazgo | Severidad | Estado |
|---|---|---|
| Faltaba el caso "rango permitido presente + precio propuesto `null`": una mutación real (quitar el check `!== null`) escalaría indebidamente por coerción de `null` a `0` en la comparación, sin que ningún test lo detectara | CRÍTICO | **Atendido**: agregado test que cubre exactamente esa combinación |
| `mensajeSiguientePaso` (C2) solo tenía un caso de valores fijos; no distinguía "usa el dato real" de "valor hardcodeado" — contradice la Regla 3 (nunca inventar canal/tiempo) | CRÍTICO | **Atendido**: agregado un segundo caso con canal/tiempo distintos, confirmando que el mensaje varía según la entrada |
| Frontera exacta (`precioPropuestoUSD === desde`/`=== hasta`) no probada; decisión de inclusión de los extremos no confirmada explícitamente | DUDOSO | **Atendido**: agregados 2 tests de límite inclusive, y documentada la decisión en `specs/H-07.md` Regla 1 |
| Assert de C3 basado en substring `"contacto"`, frágil ante refraseo | DUDOSO | No atendido — detecta correctamente inversiones de lógica reales, se acepta el trade-off |
| `toContain("4")` en C2 es un assert débil de substring | MENOR | No atendido — cosmético, el nuevo test de "Email"/"12" ya refuerza la cobertura real |
| Solo un caso de schema Zod inválido probado | MENOR | No atendido — un caso representativo ya demuestra que la validación está activa |

## Resumen

Tras aplicar los hallazgos de mayor señal (2 CRÍTICO + 1 DUDOSO), la suite de H-07 quedó en 12/12 archivos, 81/81 pruebas, typecheck y lint limpios. Quedan 3 hallazgos de bajo riesgo sin atender, documentados arriba.

## Revisión de seguridad (security-reviewer)

Este código valida entrada no confiable derivada de un LLM (H-06), lo que dispara el trigger de seguridad obligatorio del proyecto. Veredicto: **APROBADO**.

| Hallazgo | Severidad | Estado |
|---|---|---|
| `precioPropuestoUSD`/`desde`/`hasta` aceptaban `Infinity` (pasa `.positive()` pero no es un número real) | MEDIUM | **Atendido**: agregado `.finite()` a los tres, más un test de regresión |
| `canal` (en `ResultadoAsignacion`, aún no implementado) es `string` libre sin enum cerrado; riesgo futuro si `asignarYNotificarHumano` lo deriva de datos influenciados por el visitante/modelo | HIGH (condicional a trabajo futuro) | **Anotado** en `specs/H-07.md` como requisito antes de implementar `asignarYNotificarHumano` — no aplica al código actual |
| Mensaje de error sin fuga de información (no incluye `resultado.error` de Zod ni la entrada cruda) | LOW | Sin acción — ya correcto |
| Sin prompt injection activo en el módulo (no interpola texto libre del LLM en ningún prompt) | LOW | Sin acción — ya correcto |

## Segunda pasada adversarial (2026-12-13)

Revisión complementaria frente a `specs/H-07.md`, `lib/supervisor/escalacion.ts` y `tests/supervisor/escalacion.test.ts`:

- **Coincidencias confirmadas:** tanto la primera pasada de `revisor-test` (coerción `null` → `0`, valores hardcodeados en `mensajeSiguientePaso`, fronteras inclusive `29` y `2000`) como la revisión de seguridad (`.finite()` contra `Infinity` y riesgo de `canal` libre) fueron muy sólidas y quedaron bien resueltas.
- **`rangoPermitidoUSD` acepta rangos invertidos (`desde > hasta`) — DUDOSO:** a diferencia de `Paquete` en H-01 (`lib/catalogo/paquete.ts:27`), `SenalesConversacion` (`lib/supervisor/escalacion.ts:9`) no incluye `.refine((r) => r.desde <= r.hasta)`. Si el LLM o el llamador entrega `{ desde: 2000, hasta: 29 }`, cualquier precio propuesto cumple `precio < desde || precio > hasta` y escala siempre en lugar de rechazarse con `SenalesInvalidasError`.
- **`mensajeSiguientePaso` no valida `tiempoRespuestaHoras` ni `canal` vacío — DUDOSO:** el `security-reviewer` anotó bien el riesgo de `canal` como string libre, pero no señaló que `tiempoRespuestaHoras` tampoco tiene validación (`0`, negativo o `NaN` producen `"Tiempo de respuesta estimado: -5 horas."` o `"NaN horas."`), ni que `canal: ""` genera una frase rota.
- **Cobertura completa de la historia (`asignarYNotificarHumano`) inexistente — CRÍTICO (historia completa):** aunque excluida del alcance unitario, la notificación real al humano (C1) y la lectura real de disponibilidad (C2/C3) aún no existen ni tienen pruebas de integración/evals.
- **Detalles menores no reportados — MENOR:**
  1. El test de `.finite()` (`escalacion.test.ts:80-87`) solo prueba `precioPropuestoUSD: Infinity`; si se quitara `.finite()` de `desde` o `hasta`, ningún test fallaría. Tampoco se prueban `0` ni negativos en `precioPropuestoUSD`.
  2. `specs/H-07.md:23-24` todavía no refleja `.finite()` en el contrato de `SenalesConversacion`.
  3. Copy: `"Dejanos"` (`escalacion.ts:47`) usa voseo frente al tuteo general del repositorio.

## Resumen para decidir (consolidado)

| Hallazgo | Severidad | Estado / Acción sugerida |
|---|---|---|
| `asignarYNotificarHumano` (notificación y disponibilidad reales) inexistente | CRÍTICO (historia completa) | Implementar integración/evals con `canal` en `z.enum` cerrado antes de cerrar H-07 |
| `rangoPermitidoUSD` acepta `desde > hasta` (escalación perpetua) | DUDOSO | Agregar `.refine((r) => r.desde <= r.hasta)` a `rangoPermitidoUSD` y test de rango invertido |
| `mensajeSiguientePaso` no valida `tiempoRespuestaHoras > 0` finito ni `canal` no vacío | DUDOSO | Validar `ResultadoAsignacion` con Zod (junto con el enum cerrado de `canal` anotado por seguridad) |
| Assert de C3 basado en substring `"contacto"` | DUDOSO | Aceptado como trade-off (ya evaluado en la primera pasada) |
| `.finite()` no probado en `desde`/`hasta`, falta `0`/negativo y `.finite()` omitido en `specs/H-07.md` | MENOR | Opcional: alinear spec y añadir 1-2 casos de regresión |
| Inconsistencia de copy (`"Dejanos"`), `toContain("4")` y un solo caso Zod inválido | MENOR | Descartable |

Suite final: 12/12 archivos, 82/82 pruebas, typecheck y lint limpios.
