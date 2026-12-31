import catalogoCrudo from "@/lib/catalogo/catalogo-memoria.json";
import { Paquete } from "@/lib/catalogo/paquete";
import { VentaAgregada } from "@/lib/catalogo/sugerencias";

/** Catálogo fijo para DATOS_MODO=memoria (clases en vivo y E2E, sin depender de Supabase/Docker). */
export function cargarCatalogoMemoria(): Paquete[] {
  return Paquete.array().parse(catalogoCrudo);
}

/** Ranking de "más vendidos" fijo para DATOS_MODO=memoria (H-13), ya ordenado de mayor a menor. */
export function cargarVentasAgregadasMemoria(): VentaAgregada[] {
  return VentaAgregada.array().parse([
    { paqueteId: "a1111111-1111-4111-8111-111111111103", cantidadVendida: 12 },
    { paqueteId: "a1111111-1111-4111-8111-111111111108", cantidadVendida: 8 },
    { paqueteId: "a1111111-1111-4111-8111-111111111101", cantidadVendida: 5 },
  ]);
}
