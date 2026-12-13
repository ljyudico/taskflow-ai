# Revisión adversarial — H-07 (Supervisor que escala a un humano)

> Generado por el subagente `revisor-test`. `asignarYNotificarHumano` queda fuera de alcance por instrucción explícita: la spec la asigna a integración/evals cuando se implemente.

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

Suite final: 12/12 archivos, 82/82 pruebas, typecheck y lint limpios.
