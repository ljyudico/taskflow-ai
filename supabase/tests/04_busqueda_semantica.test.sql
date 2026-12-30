-- H-05: buscar_paquetes_semanticos devuelve lo que supera el umbral de similitud (Regla 4)
-- y nada de lo que queda por debajo; al ser security invoker sobre una tabla de lectura
-- pública, un visitante anónimo (rol anon) puede llamarla igual que lee el catálogo.
begin;
create extension if not exists pgtap with schema extensions;
select plan(3);

-- Vectores de prueba de 384 dimensiones, simples y exactos de construir/razonar:
-- v_consulta y v_cercano son el mismo vector (similitud = 1, por encima de cualquier umbral).
-- v_lejano es ortogonal a v_consulta (similitud = 0, por debajo del umbral por defecto 0.5).
insert into public.paquetes (id, nombre, vertical, escalon, descripcion, disponible, embedding) values
  (
    '00000000-0000-0000-0000-00000000e001',
    'Paquete cercano a la consulta',
    'manufactura', 'sprint_diagnostico', 'Para la prueba de similitud alta.', true,
    (array_fill(0::real, array[383]) || array[1::real])::real[]::extensions.vector(384)
  ),
  (
    '00000000-0000-0000-0000-00000000e002',
    'Paquete lejano de la consulta',
    'manufactura', 'sprint_diagnostico', 'Para la prueba de similitud baja.', true,
    (array[1::real] || array_fill(0::real, array[383]))::real[]::extensions.vector(384)
  );

set local role anon;

select results_eq(
  $$
    select id from public.buscar_paquetes_semanticos(
      (array_fill(0::real, array[383]) || array[1::real])::real[]::extensions.vector(384),
      0.5,
      10
    )
  $$,
  $$ values ('00000000-0000-0000-0000-00000000e001'::uuid) $$,
  'Solo el paquete por encima del umbral de similitud aparece en el resultado (Regla 4)'
);

select is_empty(
  $$
    select id from public.buscar_paquetes_semanticos(
      (array_fill(0::real, array[383]) || array[1::real])::real[]::extensions.vector(384),
      0.5,
      10
    ) where id = '00000000-0000-0000-0000-00000000e002'
  $$,
  'El paquete ortogonal a la consulta, por debajo del umbral, no aparece'
);

select lives_ok(
  $$
    select * from public.buscar_paquetes_semanticos(
      (array_fill(0::real, array[383]) || array[1::real])::real[]::extensions.vector(384)
    )
  $$,
  'Un visitante anónimo puede ejecutar buscar_paquetes_semanticos (security invoker + catálogo público)'
);

select * from finish();
rollback;
