-- Hallazgos de security-reviewer sobre H-03 v2 (Bloque C, antes del PR):
--
-- CRITICAL: la política de insert de "ordenes" era `with check (true)` sin restringir
-- qué valores de "estado" acepta. Cualquiera con la anon key podía llamar al REST de
-- PostgREST directamente e insertar una orden ya 'aprobada'/'rechazada', saltándose
-- por completo el paso de aprobación humana de H-09 — sin necesitar conocer ningún id.
--
-- HIGH: "orden_items" aceptaba nombre/vertical/escalon/subtotal arbitrarios del
-- cliente sin atarlos al paquete_id real (fraude de precio/datos en el snapshot), y
-- "ordenes.total_orientativo" tampoco se verificaba contra la suma real de los items.

-- CRITICAL: el estado inicial de una orden solo puede ser uno de los dos valores de
-- arranque del ciclo de vida (H-09: pendiente_contacto / pendiente_aprobacion_humana);
-- nunca un estado terminal ('aprobada'/'rechazada') directo desde el cliente. No hay
-- política de update para esos estados (su transición real queda para H-09), así que
-- esto cierra el insert como único vector.
drop policy "cualquiera crea una orden" on public.ordenes;
create policy "cualquiera crea una orden" on public.ordenes
  for insert to anon, authenticated
  with check (estado in ('pendiente_contacto', 'pendiente_aprobacion_humana'));

-- HIGH: nombre/vertical/escalon/subtotal de cada item los fija este trigger a partir
-- del paquete real; solo se confía en paquete_id y cantidad, nunca en lo que mande
-- el cliente para los demás campos (aunque los siga aceptando el insert).
create or replace function public.fijar_item_orden_desde_catalogo()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  p record;
begin
  select nombre, vertical, escalon, precio_desde
  into p
  from public.paquetes
  where id = new.paquete_id;

  if not found then
    raise exception 'El paquete % no existe en el catálogo', new.paquete_id;
  end if;

  new.nombre := p.nombre;
  new.vertical := p.vertical;
  new.escalon := p.escalon;
  new.subtotal := case
    when p.escalon = 'sprint_diagnostico' and p.precio_desde is not null then p.precio_desde * new.cantidad
    else null
  end;
  return new;
end;
$$;

create trigger orden_items_fijar_desde_catalogo
  before insert on public.orden_items
  for each row execute function public.fijar_item_orden_desde_catalogo();

-- HIGH (continuación): total_orientativo de la orden se recalcula siempre como la
-- suma real de subtotales de sus items, nunca lo que mande el cliente al crearla.
create or replace function public.recalcular_total_orden()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.ordenes
  set total_orientativo = coalesce(
    (select sum(subtotal) from public.orden_items where orden_id = new.orden_id),
    0
  )
  where id = new.orden_id;
  return new;
end;
$$;

create trigger orden_items_recalcular_total
  after insert on public.orden_items
  for each row execute function public.recalcular_total_orden();

-- MEDIUM: defensa en profundidad (el trigger de arriba ya nunca produce un subtotal
-- negativo porque precio_desde es positive y cantidad > 0, pero no cuesta nada fijarlo).
alter table public.orden_items
  add constraint subtotal_no_negativo check (subtotal is null or subtotal >= 0);

-- LOW: allowlist de moneda. Hoy no hay insert público en paquetes; defensa en
-- profundidad si el día de mañana se abre un insert/admin sin revisar este constraint.
alter table public.paquetes
  add constraint moneda_valida check (moneda = 'USD');
