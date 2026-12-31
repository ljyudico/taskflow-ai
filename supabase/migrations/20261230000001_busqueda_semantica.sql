-- H-05 · Búsqueda semántica en el catálogo. Ver specs/H-05.md para las reglas de negocio.
--
-- Modelo elegido: gte-small vía el runtime nativo de Supabase Edge Functions (Supabase.ai),
-- que produce vectores de 384 dimensiones. La spec dejaba el proveedor/dimensión abiertos a
-- la implementación ("no se inventa un número sin confirmarlo con el proveedor elegido");
-- se fija 384 aquí, no los 1536 que la spec usaba como placeholder.
--
-- Sin RLS nueva (Regla 7 de H-05): la columna embedding hereda la política pública de
-- solo lectura que ya tiene public.paquetes (ver 20261229000001_catalogo_paquetes.sql);
-- buscar_paquetes_semanticos es security invoker, así que corre con los permisos de quien
-- llama, no necesita su propia política.
alter table public.paquetes add column embedding extensions.vector(384);

create index paquetes_embedding_hnsw_idx on public.paquetes
  using hnsw (embedding extensions.vector_cosine_ops);

-- Regla 6 de H-05: disponible = false no deja de ser relevante, se muestra igual con aviso
-- en la UI (misma decisión que ya tomó obtenerCatalogo en lib/catalogo/repositorio.ts) —
-- por eso esta función no filtra por disponible.
create function public.buscar_paquetes_semanticos(
  consulta extensions.vector(384),
  umbral float4 default 0.5,
  cantidad int default 20
)
returns table (
  id uuid,
  nombre text,
  vertical public.vertical,
  escalon public.escalon,
  descripcion text,
  precio_desde numeric(10,2),
  precio_hasta numeric(10,2),
  moneda text,
  disponible boolean,
  similitud float8
)
language sql
security invoker
stable
as $$
  select
    p.id,
    p.nombre,
    p.vertical,
    p.escalon,
    p.descripcion,
    p.precio_desde,
    p.precio_hasta,
    p.moneda,
    p.disponible,
    1 - (p.embedding <=> consulta) as similitud
  from public.paquetes p
  where p.embedding is not null
    and 1 - (p.embedding <=> consulta) >= umbral
  order by p.embedding <=> consulta
  limit cantidad;
$$;
