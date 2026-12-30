import "server-only";
import { leerEnv } from "@/lib/env";
import type { DatosContacto, EstadoOrden, ItemOrden, Orden } from "@/lib/pedido/orden";
import { guardarOrdenMemoria, obtenerOrdenMemoria } from "@/lib/pedido/datos-memoria";
import { guardarOrden, obtenerOrden } from "@/lib/pedido/repositorio";
import { crearClienteServidor } from "@/lib/supabase/servidor";

type NuevaOrden = {
  estado: EstadoOrden;
  contacto: DatosContacto;
  items: ItemOrden[];
  totalOrientativo: number;
};

/** Guarda una orden ya construida (construirOrden): memoria o Supabase, según DATOS_MODO. */
export async function guardarOrdenActual(orden: NuevaOrden): Promise<Pick<Orden, "id" | "creadoEn">> {
  const env = leerEnv();
  if (env.DATOS_MODO === "memoria") {
    return guardarOrdenMemoria(orden);
  }
  const cliente = await crearClienteServidor();
  return guardarOrden(cliente, orden);
}

/** Lee una orden por id (C2 de H-03): memoria o Supabase, según DATOS_MODO. */
export async function obtenerOrdenActual(id: string): Promise<Orden | null> {
  const env = leerEnv();
  if (env.DATOS_MODO === "memoria") {
    return obtenerOrdenMemoria(id);
  }
  const cliente = await crearClienteServidor();
  return obtenerOrden(cliente, id);
}
