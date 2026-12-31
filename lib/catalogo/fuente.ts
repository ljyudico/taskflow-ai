import "server-only";
import { leerEnv } from "@/lib/env";
import type { Paquete } from "@/lib/catalogo/paquete";
import type { VentaAgregada } from "@/lib/catalogo/sugerencias";
import { cargarCatalogoMemoria, cargarVentasAgregadasMemoria } from "@/lib/catalogo/datos-memoria";
import { obtenerCatalogo, obtenerVentasAgregadas } from "@/lib/catalogo/repositorio";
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

/** Ranking de "más vendidos" (H-13): memoria (fixture fijo) o Supabase, según DATOS_MODO. */
export async function obtenerVentasAgregadasActuales(): Promise<VentaAgregada[]> {
  const env = leerEnv();
  if (env.DATOS_MODO === "memoria") {
    return cargarVentasAgregadasMemoria();
  }
  const cliente = await crearClienteServidor();
  return obtenerVentasAgregadas(cliente);
}
