import type { SupabaseClient } from "@supabase/supabase-js";
import { Paquete } from "@/lib/catalogo/paquete";
import { VentaAgregada } from "@/lib/catalogo/sugerencias";

/**
 * Lee el catálogo real desde Supabase (H-01). RLS ya garantiza que cualquiera puede leerlo.
 * No filtra por "disponible": trae también los no disponibles a propósito, porque el
 * flujo de H-01 (diagrama, C3) exige mostrarlos con "no disponible para esta vertical",
 * no ocultarlos (security-reviewer lo marcó como LOW a confirmar; es el diseño de la spec).
 */
export async function obtenerCatalogo(cliente: SupabaseClient): Promise<Paquete[]> {
  const { data, error } = await cliente
    .from("paquetes")
    .select("id, nombre, vertical, escalon, descripcion, precio_desde, precio_hasta, moneda, disponible");

  if (error) {
    console.error(`No se pudo leer el catálogo: ${error.message}`);
    throw new Error("No se pudo leer el catálogo");
  }

  const crudo = (data ?? []).map((fila) => ({
    id: fila.id,
    nombre: fila.nombre,
    vertical: fila.vertical,
    escalon: fila.escalon,
    descripcion: fila.descripcion,
    // numeric en Postgres llega como string vía PostgREST, no como number.
    precioDesde: fila.precio_desde === null ? null : Number(fila.precio_desde),
    precioHasta: fila.precio_hasta === null ? null : Number(fila.precio_hasta),
    moneda: fila.moneda,
    disponible: fila.disponible,
  }));

  return Paquete.array().parse(crudo);
}

/**
 * Ranking de "más vendidos" (Regla 7, H-13): suma cantidad por paquete sobre todas las
 * órdenes existentes, sin filtrar por estado (una orden rechazada también refleja interés
 * real). Se agrega en JS en vez de con una función SQL nueva: specs/H-13.md solo exige
 * "una consulta agregada (group by/sum)", no un objeto de esquema nuevo.
 */
export async function obtenerVentasAgregadas(cliente: SupabaseClient): Promise<VentaAgregada[]> {
  const { data, error } = await cliente.from("orden_items").select("paquete_id, cantidad");

  if (error) {
    console.error(`No se pudo leer las ventas agregadas: ${error.message}`);
    throw new Error("No se pudo leer las ventas agregadas");
  }

  const totales = new Map<string, number>();
  for (const fila of (data ?? []) as { paquete_id: string; cantidad: number }[]) {
    totales.set(fila.paquete_id, (totales.get(fila.paquete_id) ?? 0) + fila.cantidad);
  }

  const ranking = [...totales.entries()]
    .map(([paqueteId, cantidadVendida]) => ({ paqueteId, cantidadVendida }))
    .sort((a, b) => b.cantidadVendida - a.cantidadVendida);

  return VentaAgregada.array().parse(ranking);
}
