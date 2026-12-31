// H-13 · Banner "Te puede interesar". Ver specs/H-13.md para las reglas de negocio.
import { z } from "zod";
import type { Paquete } from "@/lib/catalogo/paquete";
import type { Carrito } from "@/lib/carrito/carrito";
import { UMBRAL_SIMILITUD, type ResultadoBusqueda } from "@/lib/busqueda/catalogo-semantico";

export const MAXIMO_SUGERENCIAS = 12;

export const VentaAgregada = z.object({
  paqueteId: z.string().uuid(),
  cantidadVendida: z.number().int().nonnegative(),
});
export type VentaAgregada = z.infer<typeof VentaAgregada>;

function esRelacionadoPorVerticalOEscalon(candidato: Paquete, carritoActual: Paquete[]): boolean {
  return carritoActual.some((p) => p.vertical === candidato.vertical || p.escalon === candidato.escalon);
}

function dedupePorId(paquetes: Paquete[]): Paquete[] {
  const vistos = new Map<string, Paquete>();
  for (const p of paquetes) {
    if (!vistos.has(p.id)) vistos.set(p.id, p);
  }
  return [...vistos.values()];
}

/**
 * Pura (Reglas 2-8 de H-13): decide y ordena qué paquetes sugerir. No toca red ni DB.
 * Relacionados con el carrito siempre van primero (Regla 5); "más vendidos" completa el
 * resto hasta MAXIMO_SUGERENCIAS, o es la única fuente si el carrito está vacío.
 */
export function construirSugerencias(args: {
  carrito: Carrito;
  catalogo: Paquete[];
  relacionadosSemanticos?: ResultadoBusqueda[];
  masVendidos: VentaAgregada[];
}): Paquete[] {
  const { carrito, catalogo, relacionadosSemanticos, masVendidos } = args;

  const idsEnCarrito = new Set(carrito.items.map((item) => item.paqueteId));
  const noEstaEnCarritoNiNoDisponible = (p: Paquete) => !idsEnCarrito.has(p.id) && p.disponible;
  const paquetesEnCarrito = catalogo.filter((p) => idsEnCarrito.has(p.id));

  let relacionados: Paquete[] = [];
  if (paquetesEnCarrito.length > 0) {
    // Regla 6a: similitud semántica de H-05, si viene disponible.
    if (relacionadosSemanticos && relacionadosSemanticos.length > 0) {
      relacionados = dedupePorId(
        relacionadosSemanticos
          .filter((r) => r.similitud >= UMBRAL_SIMILITUD)
          .map((r) => r.paquete)
          .filter(noEstaEnCarritoNiNoDisponible),
      );
    } else {
      // Regla 6b: fallback por vertical/escalón cuando H-05 no está disponible.
      relacionados = catalogo.filter(
        (p) => noEstaEnCarritoNiNoDisponible(p) && esRelacionadoPorVerticalOEscalon(p, paquetesEnCarrito),
      );
    }
  }

  const idsRelacionados = new Set(relacionados.map((p) => p.id));
  const masVendidosPaquetes = masVendidos
    .map((venta) => catalogo.find((p) => p.id === venta.paqueteId))
    .filter((p): p is Paquete => p !== undefined)
    .filter(noEstaEnCarritoNiNoDisponible)
    .filter((p) => !idsRelacionados.has(p.id));

  return [...relacionados, ...masVendidosPaquetes].slice(0, MAXIMO_SUGERENCIAS);
}
