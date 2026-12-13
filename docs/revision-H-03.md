# Revisión adversarial — H-03 (Pedido desde el carrito)

> Generado por el subagente `revisor-test`. Es un reporte para decidir, no cambios aplicados.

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

## Resumen para decidir

| Hallazgo | Severidad | Acción sugerida |
|---|---|---|
| C2 sin cobertura verificada (E2E/página no revisados) | CRÍTICO (condicional) | Confirmar por separado que `app/pedido/[id]/page.tsx` y su E2E existen y pasan antes de cerrar H-03 |
| Falta caso de dos subtotales numéricos en C5 | DUDOSO | Agregar un test con 2 líneas numéricas (p.ej. 100+50=150) |
| Falta caso `empresa` inválida/ausente en C4 | DUDOSO | Agregar test de empresa vacía/ausente |
| `items` no se valida con Zod en runtime | DUDOSO | Decidir si se confía en H-02 o se agrega `ItemOrden.parse()` por línea |
| C1: snapshot nunca pasa por `Orden.parse()` en el test | DUDOSO | Opcional: reforzar con `.parse()` además de `toEqual` |
| C2 del backlog reinterpretado sin nota explícita | MENOR | Agregar una línea en `specs/H-03.md` documentando la adaptación |
