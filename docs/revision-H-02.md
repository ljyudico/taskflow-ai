# Revisión adversarial de pruebas · H-02 (Carrito de paquetes)

> Generado por el subagente `revisor-test` (ver `.claude/agents/revisor-test.md`) el 2026-12-09, contra `specs/H-02.md` y los tests vigentes en ese momento (`tests/carrito/carrito.test.ts`). No modifica código ni tests — es un reporte para que una persona decida qué atender. Incluye una segunda pasada sobre el fix posterior de validación de `cantidad` y una tercera pasada adversarial complementaria el 2026-12-13.

## C1 · Veo escalón, vertical y subtotal (o "cotización según alcance")

- `tests/carrito/carrito.test.ts` ("calcula el subtotal numérico... (C1)") solo hace `expect(lineas[0]?.subtotal).toBe(200)`. No afirma nada sobre que `linea.paquete.vertical` o `linea.paquete.escalon` estén presentes o correctos — la palabra "veo" del criterio es sobre lo que se renderiza, y lo único verificado es el número. El dato *existe* (todo `paquete` va dentro de `LineaCarrito`), pero el test no lo afirma, así que un bug que omitiera `vertical`/`escalon` al construir la línea no se detectaría aquí.
- La mitad "cotización según alcance" de C1 está cubierta, pero bajo otra etiqueta ("Regla 5"), no C1 — es cobertura real, solo mal rotulada.
- **Veredicto: DUDOSO** — el número se prueba bien; "veo el escalón y la vertical" no se afirma explícitamente en ningún assert.

## C2 · Dos paquetes de escalones distintos, no agrupados

- El test ("no agrupa paquetes distintos aunque compartan escalón (C2)") construye **p1 y p2 con el mismo escalón** (`sprint_diagnostico` por defecto, solo cambia `id`/`vertical`/`nombre`). El criterio literal de la spec habla de "dos paquetes de **escalones distintos**", y ese escenario nunca se ejecuta.
- La lógica real de agrupación es por `paqueteId` (`carrito.ts`, `item.paqueteId === paquete.id`), no por escalón, así que el test SÍ prueba la invariante correcta — y de hecho es una prueba más fuerte que la literal del criterio, porque fuerza el caso "mismo escalón, no debe agrupar". Si alguien agrupara por error usando `escalon` en vez de `paqueteId`, este test lo detectaría; pero el escenario textual exacto del criterio (escalones distintos) nunca se corrió.
- **Veredicto: MENOR** — cobertura funcionalmente equivalente o superior a la literal, solo el nombre del escenario no coincide con el wording de la spec.

## C3 (adaptado) · Paquete `disponible=false` bloqueado al agregar

- El test cubre bien el comportamiento adaptado: lanza `PaqueteNoDisponibleError` y verifica inmutabilidad del carrito original.
- Prueba mental: si `agregarAlCarrito` no bloqueara, el `toThrow(...)` fallaría. Si mutara el array original en vez de devolver uno nuevo, también fallaría por el `toEqual([])`. Técnicamente sólido para lo que afirma probar.
- El problema de fondo no es del test sino de la **reinterpretación en la spec**: el criterio original del backlog ("un paquete que requiere seleccionar una vertical y no la he elegido") sugiere que en algún momento se concibió un paquete *genérico* (sin vertical fija) que el visitante debía especializar al agregarlo — un flujo que H-01 eliminó al fijar `vertical` por fila. Si esa intención de producto seguía viva, el criterio original **nunca se implementó ni se probó**; se sustituyó por otro bloqueo que coincidentemente también cierra con "mensaje claro + carrito sin cambios", dando la apariencia de que "C3 está cubierto" cuando en realidad el C3 *original* del backlog quedó descartado por decisión editorial de la spec, no por una prueba que lo descarte técnicamente.
- **Veredicto: DUDOSO** a nivel de test (prueba exactamente lo que dice probar); pendiente de confirmación de producto sobre si la selección de vertical al agregar es un requisito real perdido o genuinamente obsoleto.

## C4 · Agregar el mismo paquete incrementa cantidad, no duplica

- El test compara el array completo (`toEqual([{ paqueteId, cantidad: 2 }])`), lo que detecta tanto duplicación de línea como fallo de incremento.
- **Veredicto: sin hallazgo**.

## C5 · El total solo suma la línea Sprint, excluye Licencia

- El test arma un carrito con una línea Sprint (subtotal 100) y una Licencia (subtotal `null`), y verifica `totalCarrito(lineas) === 100`.
- Prueba mental: si `totalCarrito` sumara también la de Licencia tratándola como 0 por defecto, el resultado observable es el mismo (100) — este test no distingue "excluir explícitamente" de "tratar `null` como 0 por casualidad". No es un hueco grave porque el resultado es el mismo; eso ya lo cubre aparte el test de `lineasDelCarrito`.
- **Veredicto: MENOR**.

## Hallazgos transversales

1. **`crearPaquete()` nunca pasa por `Paquete.parse()`.** Todos los tests del carrito construyen objetos `Paquete` a mano, tipados por TypeScript pero nunca validados en runtime. Como `agregarAlCarrito`/`lineasDelCarrito` tampoco llaman `Paquete.parse()` internamente, el runtime real del carrito **no valida nunca** las invariantes de H-01 (p. ej. que Licencia no tenga precio). Si en producción el catálogo llega con datos corruptos, el carrito los acepta sin chequeo, y ningún test lo detectaría porque todos alimentan objetos ya "limpios" a mano.
   - **Veredicto: CRÍTICO** si se asume que la defensa en profundidad del esquema debía aplicarse en cada capa; **DUDOSO/aceptable** si el diseño intencional es "el catálogo ya valida en el borde (Server Component + Supabase), el carrito confía en esos datos" — pero eso no está documentado ni probado, así que hoy es un supuesto implícito, no una garantía verificada.
2. **Catálogo con paquete duplicado (mismo `id` dos veces)** — no probado en `lineasDelCarrito`. `catalogo.find` tomaría el primero silenciosamente. **Veredicto: MENOR**.
3. **Carrito vacío** (`totalCarrito([])`, `lineasDelCarrito({items: []}, [...])`) no se prueba explícitamente, aunque el código probablemente lo maneja bien por `reduce`/`.map` sobre array vacío. **Veredicto: MENOR**.

## Segunda pasada: fix de validación de `cantidad` (posterior)

Tras corregir con TDD el hueco de `cantidad` fraccionaria/`NaN` (reemplazando el `if (cantidad <= 0)` manual por `ItemCarrito.shape.cantidad.safeParse(cantidad)`), se re-revisó específicamente ese cambio:

- **Veredicto: APROBADO, sin hallazgos críticos.** `safeParse` rechaza 0, negativos, decimales y `NaN`; además es estrictamente más seguro que el `if` original porque también rechaza `Infinity`/`-Infinity` y un string numérico colado por un bypass de TypeScript en runtime (casos que el chequeo manual dejaba pasar).
- Sugerencias no bloqueantes (MENOR): falta un test que fije el orden de validación cuando `cantidad` inválida y `paquete.disponible=false` coinciden a la vez; falta un test explícito para `Infinity`/`-Infinity` como regresión probada (hoy solo está cubierto por análisis de código, no por un test).

## Tercera pasada adversarial (2026-12-13)

Revisión complementaria sobre los hallazgos anteriores y lo que quedó sin reportar frente a `specs/H-02.md`, `lib/carrito/carrito.ts` y `tests/carrito/carrito.test.ts`:

- **Coincidencias confirmadas:** se confirman los hallazgos previos sobre C1 (`vertical`/`escalon` no afirmados), C3 adaptado (pendiente decisión de producto sobre el criterio original del backlog), C4 en su caso base (aunque tampoco prueba incrementar con `cantidad > 1` ni preservando otras líneas existentes), los hallazgos transversales (#1 `Paquete.parse()`, #2 catálogo duplicado, #3 carrito vacío) y la aprobación del fix de `cantidad`.
- **C2 — Reevaluación a CRÍTICO (corrección factual sobre la primera pasada):** la primera pasada afirmó que *"si alguien agrupara por error usando `escalon` en vez de `paqueteId`, este test lo detectaría"*. **Eso es falso:** la lógica de agrupación (`item.paqueteId === paquete.id`) está en `agregarAlCarrito` (`lib/carrito/carrito.ts:31`), pero el test de C2 (`tests/carrito/carrito.test.ts:58-76`) **nunca llama a `agregarAlCarrito`** — construye manualmente un carrito con dos ítems y solo ejecuta `lineasDelCarrito`. Ningún test en `carrito.test.ts` llama a `agregarAlCarrito` con un segundo paquete distinto; si `agregarAlCarrito` reemplazara `.find((item) => item.paqueteId === paquete.id)` por `carrito.items[0]`, **todos los tests actuales seguirían pasando en verde**.
- **C5 (`totalCarrito`) — Reevaluación a DUDOSO:** el test (`tests/carrito/carrito.test.ts:105-123`) solo incluye **una** línea con precio fijo (`100`) y una `licencia` (`null`). Nunca suma dos o más subtotales numéricos: si `totalCarrito` devolviera únicamente el primer subtotal no nulo en vez de sumarlos, el test seguiría pasando.
- **Capa E2E y UI faltantes (`e2e/carrito.spec.ts` y `app/carrito/page.tsx`) — CRÍTICO:** omitido por completo en las pasadas anteriores (a diferencia de `docs/revision-H-01.md`). La tabla "Cómo se prueba" de `specs/H-02.md:86-90` exige `e2e/carrito.spec.ts` para C1, C2 y C3, pero ni ese archivo ni `app/carrito/page.tsx` (`localStorage` y renderizado de líneas) existen todavía.
- **Regla 7 de `specs/H-02.md:19` sin función ni prueba — CRÍTICO / DUDOSO:** la spec establece *"Quitar una línea o bajar su cantidad a 0 la elimina del carrito; el carrito nunca contiene líneas con `cantidad <= 0`"*, pero no existe ninguna función para quitar ítems o ajustar cantidad en `lib/carrito/carrito.ts` ni test que lo cubra.
- **Regla 5 en `lineasDelCarrito`: hueco de mutación e `implementacion` sin probar — DUDOSO:** el test `"deja el subtotal en null para Implementación y Licencia (Regla 5)"` (`tests/carrito/carrito.test.ts:88-96`) solo prueba `licencia` (nunca `implementacion`) y pasa `precioDesde: null`. Si se elimina `paquete.escalon === "sprint_diagnostico" &&` en `lib/carrito/carrito.ts:53`, **todos los tests siguen pasando en verde**.

## Resumen para decidir

| Criterio / hallazgo | Veredicto | Acción sugerida |
|---|---|---|
| C1 (vertical/escalón no afirmados) | DUDOSO | Agregar asserts sobre `linea.paquete.vertical`/`escalon`/`cantidad`, o aceptar cobertura indirecta |
| C2 (nunca llama a `agregarAlCarrito` con dos paquetes distintos) | CRÍTICO (reevaluado desde MENOR) | Agregar test en `agregarAlCarrito` agregando dos paquetes distintos (mismo escalón y escalones distintos) y verificar que conserva dos líneas separadas |
| C3 adaptado | DUDOSO | Confirmar con producto si el criterio original del backlog quedó obsoleto a propósito |
| C4 | Sin hallazgo (matiz menor) | Opcional: probar incremento con `cantidad > 1` y con otras líneas ya presentes |
| C5 (`totalCarrito` nunca suma 2+ líneas con precio fijo) | DUDOSO (reevaluado desde MENOR) | Agregar al menos dos líneas de Sprint de diagnóstico junto con una de Licencia/Implementación en el test de `totalCarrito` |
| E2E y UI faltantes (`e2e/carrito.spec.ts`, `app/carrito/page.tsx`) | CRÍTICO | Implementar `app/carrito/page.tsx` + `e2e/carrito.spec.ts`, o aceptar explícitamente que v1 solo cubre lógica pura en `lib/carrito/` |
| Regla 7 (quitar línea / bajar cantidad a 0) | CRÍTICO / DUDOSO | Definir si vive en `lib/carrito/carrito.ts` (agregar función + tests) o moverla explícitamente a otra historia / fuera de alcance |
| Regla 5 en `lineasDelCarrito` (mutación + falta `implementacion`) | DUDOSO | Probar `implementacion` explícitamente y pasar precios no nulos para verificar la guarda por escalón |
| Validación runtime del catálogo en el carrito | CRÍTICO o DUDOSO según diseño intencional | Decidir si el carrito debe validar con `Paquete.parse()` o documentar explícitamente que confía en el borde |
| Catálogo duplicado / carrito vacío | MENOR | Descartable |
| Fix de `cantidad` | Sin hallazgo bloqueante | Opcional: test de orden de validaciones y de `Infinity` |
