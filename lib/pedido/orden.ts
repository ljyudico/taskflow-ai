import { z } from "zod";
import { Vertical, Escalon } from "@/lib/catalogo/paquete";
import { totalCarrito, type LineaCarrito } from "@/lib/carrito/carrito";
import { CarritoVacioError, ContactoInvalidoError } from "@/lib/pedido/errores";
import { EstadoOrden, determinarEstadoInicial } from "@/lib/pedido/aprobacion";

export const DatosContacto = z.object({
  nombre: z.string().trim().min(2).max(120),
  email: z.string().email(),
  empresa: z.string().trim().min(2).max(120),
});
export type DatosContacto = z.infer<typeof DatosContacto>;

// v2 (spec H-03): reutiliza el enum completo del ciclo de vida de lib/pedido/aprobacion.ts
// (H-09) en vez de un literal único — ver nota de versión en specs/H-03.md.
export { EstadoOrden };

export const ItemOrden = z.object({
  paqueteId: z.string().uuid(),
  nombre: z.string(),
  vertical: Vertical,
  escalon: Escalon,
  cantidad: z.number().int().positive(),
  subtotal: z.number().nonnegative().nullable(),
});
export type ItemOrden = z.infer<typeof ItemOrden>;

export const Orden = z.object({
  id: z.string().uuid(),
  estado: EstadoOrden,
  contacto: DatosContacto,
  items: z.array(ItemOrden).min(1),
  totalOrientativo: z.number().nonnegative(),
  creadoEn: z.string().datetime(),
});
export type Orden = z.infer<typeof Orden>;

/** Arma el snapshot de una orden a partir del carrito ya resuelto (C1, C3, C4, C5). */
export function construirOrden(
  lineas: LineaCarrito[],
  contacto: DatosContacto,
): Omit<Orden, "id" | "creadoEn"> {
  if (lineas.length === 0) {
    throw new CarritoVacioError();
  }
  const resultadoContacto = DatosContacto.safeParse(contacto);
  if (!resultadoContacto.success) {
    throw new ContactoInvalidoError(resultadoContacto.error.issues.map((i) => i.message).join("; "));
  }
  const items: ItemOrden[] = lineas.map((linea) => ({
    paqueteId: linea.paquete.id,
    nombre: linea.paquete.nombre,
    vertical: linea.paquete.vertical,
    escalon: linea.paquete.escalon,
    cantidad: linea.cantidad,
    subtotal: linea.subtotal,
  }));
  return {
    estado: determinarEstadoInicial(items),
    contacto: resultadoContacto.data,
    items,
    totalOrientativo: totalCarrito(lineas),
  };
}
