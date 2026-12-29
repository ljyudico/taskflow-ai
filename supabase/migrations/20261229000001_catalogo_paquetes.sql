-- H-01 · Catálogo de paquetes de servicio. Ver specs/H-01.md para las reglas de negocio.
-- Catálogo global del vendedor (TaskFlow AI): no lleva organizacion_id ni RLS multi-tenant,
-- a diferencia de ordenes/preferencias (ver specs/H-04.md Regla 1, excepción explícita).

create type public.vertical as enum ('manufactura', 'agroindustria', 'finanzas_fiscal');
create type public.escalon as enum ('sprint_diagnostico', 'implementacion', 'licencia');

create table public.paquetes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) between 2 and 120),
  vertical public.vertical not null,
  escalon public.escalon not null,
  descripcion text not null,
  precio_desde numeric(10,2),
  precio_hasta numeric(10,2),
  moneda text not null default 'USD',
  disponible boolean not null default true,
  creado_en timestamptz not null default now(),
  constraint precio_solo_sprint check (
    escalon = 'sprint_diagnostico' or (precio_desde is null and precio_hasta is null)
  )
);

alter table public.paquetes enable row level security;

-- Catálogo público: cualquiera (con o sin sesión) puede leer paquetes disponibles.
create policy "cualquiera lee el catálogo" on public.paquetes
  for select to anon, authenticated using (true);
