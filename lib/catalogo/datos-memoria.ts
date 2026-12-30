import catalogoCrudo from "@/lib/catalogo/catalogo-memoria.json";
import { Paquete } from "@/lib/catalogo/paquete";

/** Catálogo fijo para DATOS_MODO=memoria (clases en vivo y E2E, sin depender de Supabase/Docker). */
export function cargarCatalogoMemoria(): Paquete[] {
  return Paquete.array().parse(catalogoCrudo);
}
