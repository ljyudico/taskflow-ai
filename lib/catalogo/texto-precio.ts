import type { Paquete } from "@/lib/catalogo/paquete";

/** Decide el texto de precio del catálogo. Solo Sprint de diagnóstico muestra una cifra (Regla 4, H-01). */
export function textoPrecio(p: Pick<Paquete, "escalon" | "precioDesde" | "precioHasta" | "moneda">): string {
  if (p.escalon !== "sprint_diagnostico" || p.precioDesde === null || p.precioHasta === null) {
    return "Cotización según alcance";
  }
  // "en-US" fija el separador de miles con coma (ej. "2,000"), el formato usado en USD
  // independientemente del idioma del resto de la UI (es-MX usa punto para miles).
  const desde = p.precioDesde.toLocaleString("en-US");
  if (p.precioDesde === p.precioHasta) {
    return `$${desde} ${p.moneda}/mes`;
  }
  const hasta = p.precioHasta.toLocaleString("en-US");
  return `$${desde}–$${hasta} ${p.moneda}/mes`;
}
