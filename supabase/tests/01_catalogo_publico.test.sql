-- H-01: el catálogo es público. Un visitante sin sesión (rol anon) puede leerlo completo,
-- pero no puede escribirlo (solo hay política de lectura en public.paquetes).
begin;
create extension if not exists pgtap with schema extensions;
select plan(3);

insert into public.paquetes (id, nombre, vertical, escalon, descripcion, precio_desde, precio_hasta, disponible) values
  ('00000000-0000-0000-0000-00000000c001', 'Sprint de diagnóstico Manufactura', 'manufactura', 'sprint_diagnostico', 'Diagnóstico inicial.', 29, 2000, true);

set local role anon;

select results_eq(
  'select nombre from public.paquetes where id = ''00000000-0000-0000-0000-00000000c001''',
  $$ values ('Sprint de diagnóstico Manufactura'::text) $$,
  'Un visitante anónimo lee el catálogo público'
);

select throws_ok(
  $$ insert into public.paquetes (nombre, vertical, escalon, descripcion)
     values ('Paquete falso', 'manufactura', 'implementacion', 'x') $$,
  '42501',
  null,
  'Un visitante anónimo no puede insertar un paquete'
);

-- Sin política de update, el "using" se evalúa como falso para toda fila: el update
-- afecta 0 filas (no lanza error, igual patrón que 00_multitenant_rls.test.sql).
select is_empty(
  $$ update public.paquetes set disponible = false where id = '00000000-0000-0000-0000-00000000c001' returning 1 $$,
  'Un visitante anónimo no puede modificar un paquete'
);

select * from finish();
rollback;
