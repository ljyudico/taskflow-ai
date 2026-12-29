-- H-03 v2: diseño v1 aceptado (Regla 7) — sin sesión todavía, cualquiera (rol anon) puede
-- crear una orden y leerla después por su id. Esto NO es una prueba de aislamiento entre
-- organizaciones (ordenes no lleva organizacion_id hoy; ver nota de la migración).
begin;
create extension if not exists pgtap with schema extensions;
select plan(3);

insert into public.paquetes (id, nombre, vertical, escalon, descripcion, precio_desde, precio_hasta, disponible) values
  ('00000000-0000-0000-0000-00000000c001', 'Sprint de diagnóstico Manufactura', 'manufactura', 'sprint_diagnostico', 'Diagnóstico inicial.', 29, 2000, true);

set local role anon;

select lives_ok(
  $$ insert into public.ordenes (id, estado, contacto_nombre, contacto_email, contacto_empresa, total_orientativo)
     values ('00000000-0000-0000-0000-00000000d001', 'pendiente_contacto', 'Ana Pérez', 'ana@empresa.com', 'Empresa SA', 100) $$,
  'Un visitante anónimo puede crear una orden (C1)'
);

select lives_ok(
  $$ insert into public.orden_items (orden_id, paquete_id, nombre, vertical, escalon, cantidad, subtotal)
     values ('00000000-0000-0000-0000-00000000d001', '00000000-0000-0000-0000-00000000c001', 'Sprint de diagnóstico Manufactura', 'manufactura', 'sprint_diagnostico', 1, 100) $$,
  'Un visitante anónimo puede crear los items de su orden (C1)'
);

select results_eq(
  $$ select estado::text from public.ordenes where id = '00000000-0000-0000-0000-00000000d001' $$,
  $$ values ('pendiente_contacto'::text) $$,
  'Un visitante anónimo puede consultar después el estado de su orden por id (C2)'
);

select * from finish();
rollback;
