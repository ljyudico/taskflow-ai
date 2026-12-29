-- Hallazgos de security-reviewer sobre H-03 v2, corregidos en
-- 20261229000003_pedido_ordenes_seguridad.sql. Fija el comportamiento esperado.
begin;
create extension if not exists pgtap with schema extensions;
select plan(4);

insert into public.paquetes (id, nombre, vertical, escalon, descripcion, precio_desde, precio_hasta, disponible) values
  ('00000000-0000-0000-0000-00000000c001', 'Sprint de diagnóstico Manufactura', 'manufactura', 'sprint_diagnostico', 'Diagnóstico inicial.', 100, 2000, true);

set local role anon;

-- CRITICAL (corregido): no se puede crear directamente una orden ya 'aprobada'/'rechazada'.
select throws_ok(
  $$ insert into public.ordenes (id, estado, contacto_nombre, contacto_email, contacto_empresa, total_orientativo)
     values ('00000000-0000-0000-0000-00000000d100', 'aprobada', 'Ana Pérez', 'ana@empresa.com', 'Empresa SA', 1) $$,
  '42501',
  null,
  'No se puede crear una orden con estado ya terminal (CRITICAL corregido)'
);

-- Preparar una orden válida para probar el trigger de orden_items.
insert into public.ordenes (id, estado, contacto_nombre, contacto_email, contacto_empresa, total_orientativo)
  values ('00000000-0000-0000-0000-00000000d101', 'pendiente_contacto', 'Ana Pérez', 'ana@empresa.com', 'Empresa SA', 1);

-- HIGH (corregido): nombre/vertical/escalon/subtotal del item los fija el trigger desde
-- el catálogo real, ignorando los valores (falsos) que mande el cliente.
insert into public.orden_items (orden_id, paquete_id, nombre, vertical, escalon, cantidad, subtotal) values (
  '00000000-0000-0000-0000-00000000d101',
  '00000000-0000-0000-0000-00000000c001',
  'Paquete Fantasma Gratis', -- nombre falso: debe ser reemplazado
  'finanzas_fiscal',          -- vertical falsa: debe ser reemplazada
  'licencia',                 -- escalón falso: debe ser reemplazado
  2,
  0.01                        -- subtotal falso (casi gratis): debe recalcularse a 200 (100*2)
);

select results_eq(
  $$ select nombre, vertical::text, escalon::text, subtotal
     from public.orden_items where orden_id = '00000000-0000-0000-0000-00000000d101' $$,
  $$ values ('Sprint de diagnóstico Manufactura'::text, 'manufactura'::text, 'sprint_diagnostico'::text, 200.00::numeric) $$,
  'El trigger fija nombre/vertical/escalon/subtotal desde el catálogo real, no desde el cliente (HIGH corregido)'
);

-- HIGH (corregido): total_orientativo de la orden se recalcula desde la suma real de items,
-- nunca queda en el "1" falso que se mandó al crearla.
select results_eq(
  $$ select total_orientativo from public.ordenes where id = '00000000-0000-0000-0000-00000000d101' $$,
  $$ values (200.00::numeric) $$,
  'total_orientativo se recalcula desde la suma real de los items (HIGH corregido)'
);

-- MEDIUM: un paquete_id que no existe en el catálogo se rechaza (el trigger no puede
-- fijar nombre/vertical/escalon desde algo que no está).
select throws_ok(
  $$ insert into public.orden_items (orden_id, paquete_id, nombre, vertical, escalon, cantidad, subtotal)
     values ('00000000-0000-0000-0000-00000000d101', '00000000-0000-0000-0000-00000000c999', 'x', 'manufactura', 'sprint_diagnostico', 1, 1) $$,
  null,
  null,
  'Un paquete_id inexistente se rechaza al crear el item'
);

select * from finish();
rollback;
