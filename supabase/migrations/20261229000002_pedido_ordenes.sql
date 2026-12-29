-- H-03 v2 · Pedido (solicitud) desde el carrito. Ver specs/H-03.md para las reglas de negocio.
--
-- Diseño v1 aceptado (specs/H-03.md Regla 7): todavía no hay sesión al confirmar un pedido,
-- así que "ordenes" NO lleva organizacion_id ni RLS por organización. El id (uuid) es la única
-- "clave de acceso": la app nunca expone un listado de órdenes, solo lectura por id exacto.
-- H-04 deberá reemplazar esto por una política real cuando exista sesión en el flujo de pedido.
--
-- 4 valores (ciclo de vida completo de H-09, spec v2), sin default: el estado inicial lo decide
-- la app (determinarEstadoInicial en lib/pedido/aprobacion.ts), nunca la base.
create type public.estado_orden as enum (
  'pendiente_contacto',
  'pendiente_aprobacion_humana',
  'aprobada',
  'rechazada'
);

create table public.ordenes (
  id uuid primary key default gen_random_uuid(),
  estado public.estado_orden not null,
  contacto_nombre text not null check (char_length(contacto_nombre) between 2 and 120),
  contacto_email text not null check (contacto_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  contacto_empresa text not null check (char_length(contacto_empresa) between 2 and 120),
  total_orientativo numeric(10,2) not null check (total_orientativo >= 0),
  creado_en timestamptz not null default now()
);

create table public.orden_items (
  orden_id uuid not null references public.ordenes (id) on delete cascade,
  paquete_id uuid not null references public.paquetes (id),
  nombre text not null,
  vertical public.vertical not null,
  escalon public.escalon not null,
  cantidad int not null check (cantidad > 0),
  subtotal numeric(10,2),
  primary key (orden_id, paquete_id)
);

alter table public.ordenes enable row level security;
alter table public.orden_items enable row level security;

-- v1 sin autenticación (ver Regla 7): cualquiera puede crear una orden; la lectura
-- es "using (true)" porque RLS no puede exigir "solo si conoces el id exacto" —
-- esa garantía la da la aplicación, que nunca hace un SELECT sin filtrar por id.
create policy "cualquiera crea una orden" on public.ordenes
  for insert to anon, authenticated with check (true);
create policy "cualquiera lee una orden" on public.ordenes
  for select to anon, authenticated using (true);
create policy "cualquiera crea items de orden" on public.orden_items
  for insert to anon, authenticated with check (true);
create policy "cualquiera lee items de orden" on public.orden_items
  for select to anon, authenticated using (true);
