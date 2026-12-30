# Revisión adversarial — pendientes (Prioridad 4 y 5)

Nota local, no se sube al repo. Seguimiento de la lista priorizada de 24 ítems surgida de las 12 revisiones adversariales (H-01 a H-12). Prioridad 1 ([#10](https://github.com/ljyudico/taskflow-ai/pull/10)), Prioridad 2 ([#11](https://github.com/ljyudico/taskflow-ai/pull/11)) y Prioridad 3 ([#12](https://github.com/ljyudico/taskflow-ai/pull/12)) ya están mergeadas — ver `docs/revision-adversarial-prioridad-1.md`, `-2.md` y `-3.md`. Este archivo registra lo que queda: Prioridad 4 (capas impuras pendientes) y Prioridad 5 (menores opcionales), para retomarlo cuando corresponda.

## Prioridad 4 · Capas impuras pendientes para cerrar cada historia de punta a punta

19. **H-09 → H-03:** integrar `construirOrden` con `determinarEstadoInicial` y unificar `EstadoOrden` (hoy coexisten dos `EstadoOrden` distintos: el literal único de `lib/pedido/orden.ts` y el enum completo de `lib/pedido/aprobacion.ts`).
20. **H-01, H-03, H-04, H-08, H-09 (BD + pgTAP):** crear migraciones SQL (`paquetes`, `ordenes`, `orden_items`, `preferencias_cliente`, `estado_orden` extendido) con RLS y sus pruebas pgTAP (`paquetes.sql`, `ordenes.sql`, `01_preferencias_rls.test.sql`).
21. **H-01, H-02, H-03, H-04, H-08, H-09 (UI + E2E):** implementar páginas/Server Actions (`app/catalogo`, `app/carrito`, `app/pedido/*`) y pruebas Playwright (`e2e/*.spec.ts`).
22. **H-05, H-06, H-07, H-10, H-11, H-12 (IA + `evals/`):** implementar embeddings/pgvector (H-05, incluye conectar `filtrarPorUmbral` a un caller real), herramientas concretas, agentes (`agente.ts`), `asignarYNotificarHumano` (H-07, con `canal` como `z.enum` cerrado — ver nota de seguridad en `specs/H-07.md` y el hallazgo de `security-reviewer` en `docs/revision-adversarial-prioridad-3.md` sobre capturar el `ZodError` de `mensajeSiguientePaso`), persistencia de `PatronDescartado` (H-12) y suite `evals/` con modelo guionado.
23. **H-09 (backlog):** crear ticket de seguimiento para la notificación real al cliente (C3).

## Prioridad 5 · Menores opcionales / descartables

24. Casos simétricos y cosméticos: `licencia` sin precio en `paquete.test.ts` (H-01); `determinarEstadoInicial([])` (H-09); `issue.path` en mensaje de `TelemetriaInvalidaError` (H-10); `mov()` vía `Movimiento.parse()` y redacción *"promedio del resto del lote"* en `specs/H-12.md:54,102`; unificar tuteo vs voseo (`"Probá"`, `"Dejanos"`).

## Notas acumuladas de Prioridad 1–3 relevantes para cuando se retome esto

- `docs/revision-adversarial-prioridad-1.md`: H-05 (`filtrarPorUmbral`) sin caller real — directamente relacionado con el ítem 22 de aquí.
- `docs/revision-adversarial-prioridad-3.md`: mensaje de `PaqueteNoEncontradoError` semánticamente desalineado al reutilizarse en `actualizarCantidadEnCarrito` (LOW, cosmético) — candidato a agregarse a la lista del ítem 24 si se retoma una limpieza de mensajes de error.
