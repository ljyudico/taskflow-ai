import { z } from "zod";
import type { Paquete } from "@/lib/catalogo/paquete";
import { PaqueteNoDisponibleError, PaqueteNoEncontradoError } from "@/lib/carrito/errores";

export const ItemCarrito = z.object({
  paqueteId: z.string().uuid(),
  // Tope de negocio (no hay caso real que pida más): evita overflow de numeric(10,2) al
  // multiplicar por el precio y un subtotal/total absurdo (hallazgo HIGH de security-reviewer).
  cantidad: z.number().int().positive().max(999),
});
export type ItemCarrito = z.infer<typeof ItemCarrito>;

export const Carrito = z.object({
  items: z.array(ItemCarrito),
});
export type Carrito = z.infer<typeof Carrito>;

export type LineaCarrito = {
  paquete: Paquete;
  cantidad: number;
  subtotal: number | null;
};

/** Agrega un paquete al carrito. Bloquea paquetes no disponibles (C3 adaptado, H-02). */
export function agregarAlCarrito(carrito: Carrito, paquete: Paquete, cantidad = 1): Carrito {
  const resultado = ItemCarrito.shape.cantidad.safeParse(cantidad);
  if (!resultado.success) {
    throw new RangeError(`Cantidad inválida (recibido: ${cantidad}): debe ser un entero mayor que 0`);
  }
  if (!paquete.disponible) {
    throw new PaqueteNoDisponibleError(paquete.nombre);
  }
  const existente = carrito.items.find((item) => item.paqueteId === paquete.id);
  if (existente) {
    return {
      items: carrito.items.map((item) =>
        item.paqueteId === paquete.id ? { ...item, cantidad: item.cantidad + cantidad } : item,
      ),
    };
  }
  return { items: [...carrito.items, { paqueteId: paquete.id, cantidad }] };
}

/** Quita la línea del paqueteId indicado; idempotente si no estaba (Regla 7, H-02). */
export function quitarDelCarrito(carrito: Carrito, paqueteId: string): Carrito {
  return { items: carrito.items.filter((item) => item.paqueteId !== paqueteId) };
}

/**
 * Cambia la cantidad de una línea existente; cantidad <= 0 la elimina en vez de dejarla
 * con una cantidad inválida (Regla 7, H-02: el carrito nunca contiene líneas con cantidad <= 0).
 */
export function actualizarCantidadEnCarrito(carrito: Carrito, paqueteId: string, cantidad: number): Carrito {
  if (cantidad <= 0) {
    return quitarDelCarrito(carrito, paqueteId);
  }
  const resultado = ItemCarrito.shape.cantidad.safeParse(cantidad);
  if (!resultado.success) {
    throw new RangeError(`Cantidad inválida (recibido: ${cantidad}): debe ser un entero mayor que 0`);
  }
  if (!carrito.items.some((item) => item.paqueteId === paqueteId)) {
    throw new PaqueteNoEncontradoError(paqueteId);
  }
  return {
    items: carrito.items.map((item) => (item.paqueteId === paqueteId ? { ...item, cantidad } : item)),
  };
}

/** Une cada línea del carrito con su paquete actual del catálogo (C1, C2). */
export function lineasDelCarrito(carrito: Carrito, catalogo: Paquete[]): LineaCarrito[] {
  return carrito.items.map((item) => {
    const paquete = catalogo.find((p) => p.id === item.paqueteId);
    if (!paquete) {
      throw new PaqueteNoEncontradoError(item.paqueteId);
    }
    // Subtotal = extremo inferior del rango (precioDesde) × cantidad: decisión de producto para
    // no comprometer al cliente con una cifra que podría superar lo cotizado; el rango completo
    // sigue visible en el catálogo (textoPrecio). Ver Regla 5 de specs/H-02.md.
    const subtotal =
      paquete.escalon === "sprint_diagnostico" && paquete.precioDesde !== null
        ? paquete.precioDesde * item.cantidad
        : null;
    return { paquete, cantidad: item.cantidad, subtotal };
  });
}

/** Suma solo las líneas con precio fijo; excluye las de cotización según alcance (C5, Regla 5). */
export function totalCarrito(lineas: LineaCarrito[]): number {
  return lineas.reduce((total, linea) => total + (linea.subtotal ?? 0), 0);
}
