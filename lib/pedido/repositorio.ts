import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Orden, type DatosContacto, type ItemOrden } from "@/lib/pedido/orden";
import type { EstadoOrden } from "@/lib/pedido/aprobacion";

type NuevaOrden = {
  estado: EstadoOrden;
  contacto: DatosContacto;
  items: ItemOrden[];
  totalOrientativo: number;
};

// El mensaje crudo de Postgres/PostgREST puede filtrar nombres de tabla/columna o
// hints internos (security-reviewer, MEDIUM); se registra completo server-side y se
// lanza uno genérico hacia quien llame al repositorio.
function errorRepositorio(mensaje: string, causa: { message: string } | null): Error {
  console.error(`${mensaje}${causa ? `: ${causa.message}` : ""}`);
  return new Error(mensaje);
}

/** Inserta una orden ya construida (construirOrden) junto con sus items, en una sola operación. */
export async function guardarOrden(
  cliente: SupabaseClient,
  orden: NuevaOrden,
): Promise<Pick<Orden, "id" | "creadoEn">> {
  const { data: filaOrden, error: errorOrden } = await cliente
    .from("ordenes")
    .insert({
      estado: orden.estado,
      contacto_nombre: orden.contacto.nombre,
      contacto_email: orden.contacto.email,
      contacto_empresa: orden.contacto.empresa,
      total_orientativo: orden.totalOrientativo,
    })
    .select("id, creado_en")
    .single();

  if (errorOrden || !filaOrden) {
    throw errorRepositorio("No se pudo crear la orden", errorOrden ?? { message: "sin datos de respuesta" });
  }

  const filasItems = orden.items.map((item) => ({
    orden_id: filaOrden.id,
    paquete_id: item.paqueteId,
    nombre: item.nombre,
    vertical: item.vertical,
    escalon: item.escalon,
    cantidad: item.cantidad,
    subtotal: item.subtotal,
  }));

  const { error: errorItems } = await cliente.from("orden_items").insert(filasItems);
  if (errorItems) {
    throw errorRepositorio("No se pudieron crear los items de la orden", errorItems);
  }

  return { id: filaOrden.id, creadoEn: filaOrden.creado_en };
}

/**
 * Lee una orden por su id exacto (C2 de H-03). Devuelve null si no existe, o si "id" ni
 * siquiera tiene forma de UUID (nunca lanza por "no encontrado"; security-reviewer, MEDIUM:
 * un id con formato inválido llegaba crudo a Postgres y el error devuelto filtraba
 * "invalid input syntax for type uuid: ...").
 */
export async function obtenerOrden(cliente: SupabaseClient, id: string): Promise<Orden | null> {
  if (!z.string().uuid().safeParse(id).success) {
    return null;
  }

  const { data: filaOrden, error: errorOrden } = await cliente
    .from("ordenes")
    .select("id, estado, contacto_nombre, contacto_email, contacto_empresa, total_orientativo, creado_en")
    .eq("id", id)
    .maybeSingle();

  if (errorOrden) {
    throw errorRepositorio("No se pudo leer la orden", errorOrden);
  }
  if (!filaOrden) {
    return null;
  }

  const { data: filasItems, error: errorItems } = await cliente
    .from("orden_items")
    .select("paquete_id, nombre, vertical, escalon, cantidad, subtotal")
    .eq("orden_id", id);

  if (errorItems) {
    throw errorRepositorio("No se pudieron leer los items de la orden", errorItems);
  }

  const crudo = {
    id: filaOrden.id,
    estado: filaOrden.estado,
    contacto: {
      nombre: filaOrden.contacto_nombre,
      email: filaOrden.contacto_email,
      empresa: filaOrden.contacto_empresa,
    },
    items: (filasItems ?? []).map((fila) => ({
      paqueteId: fila.paquete_id,
      nombre: fila.nombre,
      vertical: fila.vertical,
      escalon: fila.escalon,
      cantidad: fila.cantidad,
      // numeric en Postgres llega como string vía PostgREST (igual que total_orientativo abajo).
      subtotal: fila.subtotal === null ? null : Number(fila.subtotal),
    })),
    totalOrientativo: Number(filaOrden.total_orientativo),
    creadoEn: new Date(filaOrden.creado_en).toISOString(),
  };

  return Orden.parse(crudo);
}
