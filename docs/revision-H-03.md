# Revisión adversarial — H-03 (Pedido desde el carrito)

> Generado por el subagente `revisor-test`. Es un reporte para decidir, no cambios aplicados. Complementado con una segunda pasada adversarial el 2026-12-13.

Alcance: solo `tests/pedido/orden.test.ts` sobre `lib/pedido/orden.ts`/`errores.ts` (unitario de `construirOrden`). C1 y C2 también tienen pieza E2E (`e2e/pedido.spec.ts`) y pgTAP (`supabase/tests/ordenes.sql`) declaradas en la spec pero no entregadas para esta revisión — se señalan igual porque condicionan el veredicto de cobertura real.

## Por criterio

**C1 · Carrito + contacto válidos → orden `pendiente_contacto` con id** — DUDOSO
- El test (`orden.test.ts:27`) prueba bien el armado del snapshot (`estado`, `contacto`, `items`), pero `construirOrden` no asigna `id`/`creadoEn` por diseño: la mitad "recibo confirmación con su id" depende 100% del E2E no revisado.
- El test nunca corre el resultado contra `Orden.parse()`/`ItemOrden.parse()`; solo compara con `toEqual` contra un objeto armado a mano.

**C2 · Consultar la orden después por su id y ver su estado** — CRÍTICO (si se evalúa como cobertura total de H-03)
- Sin test unitario (correcto, está asignado solo a E2E en la spec). No hay evidencia revisada de que `app/pedido/[id]/page.tsx` ni el E2E existan o funcionen. Verificar aparte antes de dar H-03 por cubierta.

**C3 · Carrito vacío → error, no se crea orden** — DUDOSO
- `CarritoVacioError` bien probado con `.toThrow(ClaseDeError)` (no frágil). La garantía "no se crea ninguna orden" en Supabase depende de la capa superior (Server Action), no cubierta aquí.

**C4 · Contacto incompleto o email inválido → error, no se crea orden** — DUDOSO
- Cubre nombre vacío y email con formato inválido. Falta: `empresa` inválida/ausente, y el caso de campo completamente ausente (`undefined`) vs. string vacío (relevante solo si la validación dejara de ser Zod puro).

**C5 · Total orientativo = suma de subtotales numéricos** — DUDOSO
- El único caso con subtotal numérico real es 100 (la otra línea es `null`). Falta un caso con dos líneas numéricas distintas (p.ej. 100 + 50 = 150) para confirmar que de verdad *suma* y no solo propaga el único valor presente.

## Transversales

- **Fixtures de `items` nunca pasan por `.parse()` de Zod**, y el propio código tampoco valida `items` con `ItemOrden` en runtime (solo `contacto` pasa por `safeParse`). Si una `LineaCarrito` llegara con `cantidad: -1` o `1.5` desde H-02, `construirOrden` la aceptaría sin objeción y ningún test de H-03 lo detectaría. Severidad depende de cuánto se confíe en H-02 como barrera aguas arriba.
- **C2 del backlog ("veo su estado actualizado")** se reinterpreta implícitamente como "estado actual" (en H-03 el estado nunca transiciona, eso es H-09), pero la spec no lo anota como adaptación explícita — omisión menor de documentación.
- Dependencia cruzada con H-02: H-03 no re-verifica invariantes de `totalCarrito()`; confía ciegamente en el import. Diseño razonable, pero un regreso en H-02 rompería C5 silenciosamente si los tests de H-02 no cubren ese camino.
- Mensajes de error: uso correcto de `.toThrow(ClaseDeError)`, sin acoplar a texto exacto.

## Segunda pasada adversarial (2026-12-13)

Revisión complementaria sobre la primera pasada frente a `specs/H-03.md`, `lib/pedido/orden.ts`, `tests/pedido/orden.test.ts` y el estado real del repositorio:

- **Coincidencias confirmadas:** se confirman los hallazgos sobre C1 (`id`/`creadoEn` dependen de Supabase/E2E y el resultado no pasa por `Orden`/`ItemOrden` de Zod), C3 (`CarritoVacioError` bien probado por clase; no-persistencia depende de Server Action/E2E), C5 (un solo subtotal numérico no demuestra la suma de múltiples líneas), la falta de validación runtime de `items` y la reinterpretación implícita de C2 ("estado actualizado" → "estado actual").
- **C4 — Reevaluación a CRÍTICO parcial / DUDOSO fuerte (corrección factual sobre email inválido):** la primera pasada afirmó que *"cubre nombre vacío y email con formato inválido"*. Por prueba de mutación eso es **falso**: en `tests/pedido/orden.test.ts:53`, el único caso con email inválido (`"no-es-email"`) también pasa `nombre: "A"`, que ya viola `.min(2)`. Si se elimina `.email()` de `DatosContacto` en `lib/pedido/orden.ts:8`, **todos los tests siguen pasando en verde**. Hoy ningún test aísla un email inválido con `nombre` y `empresa` válidos (además del caso faltante de `empresa` inválida).
- **C2 y capa E2E / pgTAP — CRÍTICOS confirmados (no condicionales):** la primera pasada los dejó como "no entregadas para esta revisión / verificar aparte", pero en el repositorio actual está confirmado que **no existen** `e2e/pedido.spec.ts`, `app/pedido/confirmar/page.tsx`, `app/pedido/[id]/page.tsx`, la migración SQL de H-03 (`public.ordenes`/`orden_items`), la migración previa de H-01 (`public.paquetes`) ni `supabase/tests/ordenes.sql` (pgTAP).
- **Solo espacios en `DatosContacto` — DUDOSO:** `lib/pedido/orden.ts:6-10` usa `z.string().min(2).max(120)` sin `.trim()`, por lo que `{ nombre: "   ", email: "ana@empresa.com", empresa: "   " }` pasa sin error pese a ser datos vacíos (C4).
- **Huecos menores no reportados — MENOR:**
  1. **Inmutabilidad del snapshot (Regla 3 de `specs/H-03.md:15`):** el test de C1 no verifica explícitamente que mutar `linea.paquete` o `contacto` después de `construirOrden` deje la orden devuelta intacta.
  2. **Carrito solo con Licencia/Implementación (`totalOrientativo === 0`):** no se prueba un carrito donde todas las líneas tienen `subtotal: null`.
  3. **Orden de validaciones:** no se prueba qué error prevalece si coinciden carrito vacío y contacto inválido.

## Resumen para decidir

| Hallazgo | Severidad | Acción sugerida |
|---|---|---|
| C2, E2E (`e2e/pedido.spec.ts`), UI (`app/pedido/*`) y pgTAP (`supabase/tests/ordenes.sql` + migraciones H-01/H-03) inexistentes | CRÍTICO (confirmado) | Implementar páginas/Server Action, migraciones SQL, E2E y pgTAP, o aceptar explícitamente que v1 solo cubre lógica pura en `lib/pedido/` |
| C4: `email` inválido nunca se prueba aislado (`nombre: "A"` enmascara la falla) y falta `empresa` inválida/ausente | CRÍTICO parcial / DUDOSO | Separar los casos de C4 en `orden.test.ts`: email inválido con nombre y empresa válidos, nombre inválido aislado y empresa inválida/ausente |
| Solo espacios en `nombre`/`empresa` pasan `DatosContacto` | DUDOSO | Agregar `.trim()` antes de `.min(2)` en `DatosContacto` y su test correspondiente |
| Falta caso de dos subtotales numéricos en C5 | DUDOSO | Agregar un test con 2 líneas numéricas (p.ej. 100+50=150) |
| `items` no se valida con Zod en runtime | DUDOSO | Decidir si se confía en H-02 o se agrega `ItemOrden.parse()` por línea |
| C1: snapshot nunca pasa por `Orden.parse()`/`ItemOrden.parse()` en el test | DUDOSO | Opcional: reforzar con `.parse()` además de `toEqual` |
| C2 del backlog reinterpretado sin nota explícita | MENOR | Agregar una línea en `specs/H-03.md` documentando la adaptación |
| Inmutabilidad explícita del snapshot, carrito solo Licencia (`totalOrientativo === 0`) y orden de errores | MENOR | Descartable u opcional como regresión |
