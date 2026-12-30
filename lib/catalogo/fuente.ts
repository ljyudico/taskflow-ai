import "server-only";
import { leerEnv } from "@/lib/env";
import type { Paquete } from "@/lib/catalogo/paquete";
import { cargarCatalogoMemoria } from "@/lib/catalogo/datos-memoria";
import { obtenerCatalogo } from "@/lib/catalogo/repositorio";
import { crearClienteServidor } from "@/lib/supabase/servidor";

/** Catálogo real: memoria (clases en vivo, E2E, sin Docker) o Supabase, según DATOS_MODO. */
export async function obtenerCatalogoActual(): Promise<Paquete[]> {
  const env = leerEnv();
  if (env.DATOS_MODO === "memoria") {
    return cargarCatalogoMemoria();
  }
  const cliente = await crearClienteServidor();
  return obtenerCatalogo(cliente);
}
