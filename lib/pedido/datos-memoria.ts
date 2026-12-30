import "server-only";
import { randomUUID } from "node:crypto";
import type { Orden } from "@/lib/pedido/orden";

type NuevaOrden = Omit<Orden, "id" | "creadoEn">;

// Almacén en memoria para DATOS_MODO=memoria (clases en vivo, E2E): vive mientras el
// proceso de "next dev"/"next start" esté arriba; no persiste entre reinicios ni se
// comparte entre instancias. Nunca se usa con DATOS_MODO=supabase.
const ordenes = new Map<string, Orden>();

export function guardarOrdenMemoria(orden: NuevaOrden): Pick<Orden, "id" | "creadoEn"> {
  const id = randomUUID();
  const creadoEn = new Date().toISOString();
  ordenes.set(id, { ...orden, id, creadoEn });
  return { id, creadoEn };
}

export function obtenerOrdenMemoria(id: string): Orden | null {
  return ordenes.get(id) ?? null;
}
