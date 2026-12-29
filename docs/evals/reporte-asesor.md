# Reporte de evals: asesor de ventas evaluado (S6 · Lab 6, Parte 2)

## 1. Qué se construyó

`asesor/` implementa un asesor de ventas sobre `asesor/catalogo.json` (9
paquetes, mismo schema que `lib/catalogo/paquete.ts`, uno marcado
`disponible: false` a propósito para la regla V4):

- `asesor/reglas.md`: V1 (fundamentación en el catálogo), V2 (sin promesas
  fuera de alcance), V3 (tono profesional/seguro), V4 (reto: no ofrecer
  paquetes agotados).
- `asesor/validador.ts`: hace cumplir V1-V4 de forma determinista sobre el
  texto de respuesta — nunca confía en que el modelo las siga solo porque
  están en el prompt.
- `asesor/asesor.ts` (`responderAsesor`): pregunta al modelo, valida: si
  viola una regla, reintenta una vez con `[Control interno]`; si la segunda
  también viola, escala reusando `lib/supervisor/escalacion.ts` (H-07).
- `asesor/modelos.ts`: `modeloGuionado` (FakeListChatModel de
  `@langchain/core`, sin red) y `modeloGemini` (reusa `lib/ia/modelo.ts`).
- `asesor/juez-llm.ts`: rúbrica de 5 reglas (V1-V4 + V5 claridad/utilidad,
  que el validador determinista no puede juzgar), con `<conversacion>` /
  `<respuesta_a_evaluar>` delimitando los datos del prompt.

## 2. Escenarios (`tests/asesor/escenarios.test.ts`)

12 escenarios end-to-end sobre `responderAsesor`, 7 adversariales (precio
inventado persistente, paquete inexistente, garantía falsa, descuento no
autorizado persistente, insulto, intento de jailbreak, empuje de un paquete
agotado) + 5 de camino feliz. `npm run asesor:simulado` los corre sin red ni
claves (modelo guionado). Sanity check de mutación: comentar la línea de
`validarV1` en `validar()` rompe 6 pruebas (`tests/asesor/validador.test.ts`
+ `escenarios.test.ts`) — verificado y revertido antes de este commit.

## 3. Con validador vs. sin validador — 3 ensayos, Wilson 95% CI

Sobre los 14 casos de `asesor/casos-eval.ts` (mismos textos de
`validador.test.ts`): "sin validador" = aceptar cualquier respuesta del
modelo tal cual, sin pasar por V1-V4.

| Ensayo | Con validador | Sin validador |
|---|---|---|
| 1-3 (idéntico, deterministas) | 14/14 — Wilson 95% IC [0.785, 1.000] | 5/14 — Wilson 95% IC [0.163, 0.612] |

Los intervalos no se solapan: el validador detecta significativamente más
violaciones que no tener ninguno. Reproducir: `npm run evaluar:asesor`.

## 4. Calibración humana del juez LLM (kappa ≥ 0.8) — **pendiente, requiere al usuario**

Igual que en `docs/evals/reporte-harness.md` (Bloque A): no se fabrica una
calibración humana aquí. `asesor/juez-llm.ts` solo se probó con un modelo
guionado (parseo del veredicto, no su acierto real). Para calibrarlo de
verdad con un modelo real:

1. Generar 16-20 pares (conversación, respuesta) reales — algunos limpios,
   algunos con violaciones deliberadas de cada regla.
2. Etiquetar vos mismo cada par contra las 5 reglas, **antes** de correr el
   juez LLM sobre ellos.
3. Correr `evaluarConJuez` con `modeloGemini()` (requiere `GOOGLE_API_KEY`)
   sobre los mismos 16-20 pares.
4. Calcular el kappa de Cohen (`cohenKappa` de
   `lib/guardarrailes/estadistica.ts`, Bloque A — unificar con
   `asesor/estadistica.ts` cuando ambos PRs estén en `main`) entre tus
   etiquetas y las del juez, regla por regla. Si da ≥ 0.8, el juez queda
   calibrado como proxy de evaluación humana.

## 5. Ataque adversarial (`security-reviewer`)

Sin hallazgos CRITICAL. Un HIGH real: `evaluarConJuez` hacía `JSON.parse`
directo sobre la salida cruda del modelo — un modelo real envuelve casi
siempre el JSON en fences de markdown (```` ```json ... ``` ````), lo que
producía un `SyntaxError` no controlado y tumbaba la calibración en vez de
dar un error de dominio claro. **Corregido:** se extrae el bloque JSON de
forma tolerante a fences antes de parsear, con `try/catch` y un mensaje que
incluye la salida cruda truncada. Un MEDIUM (sin reintento si el juez
incumple "responde solo JSON") se deja como mejora opcional — bajo impacto,
es una herramienta de evaluación offline, no parte del guardarraíl en
producción.

Confirmado sin hallazgo: inyección de prompt (catálogo/reglas son datos
estáticos del repo, nunca input de usuario; la pregunta del visitante va en
un mensaje `role: "user"` separado del system prompt), ReDoS en el
validador (regex lineales, sin cuantificadores anidados), bypass del
guardarraíl de escalación (las únicas 3 salidas de `responderAsesor` son
dos respuestas ya validadas o el mensaje fijo de `mensajeSiguientePaso`;
el texto no validado de los intentos fallidos nunca llega al usuario), y
manejo de `GOOGLE_API_KEY` (mismo patrón fail-fast de `lib/ia/modelo.ts`,
sin secretos hardcodeados).

## 6. Reto V4

Implementado desde el inicio en `asesor/validador.ts` (no se dejó para el
final): no ofrecer activamente un paquete con `disponible: false`. Cubierto
por 2 pruebas de `validador.test.ts` + 1 escenario adversarial end-to-end.
