import { ItemCarrito, lineasDelCarrito } from "@/lib/carrito/carrito";
import { PaqueteNoDisponibleError } from "@/lib/carrito/errores";
import { construirOrden } from "@/lib/pedido/orden";
import type { Paquete } from "@/lib/catalogo/paquete";

type DatosFormulario = { items: string; nombre: string; email: string; empresa: string };

export type ResultadoConfirmacion =
  | { ok: true; orden: ReturnType<typeof construirOrden> }
  | { ok: false; mensaje: string };

/**
 * Valida y arma la orden a partir del carrito serializado (hidden field, porque el carrito
 * vive en localStorage y el servidor no puede leerlo) y los datos de contacto del formulario.
 * Función pura: ni toca la fuente de datos ni redirige, para poder probarla sin Next.js.
 */
export function prepararOrdenDesdeFormulario(datos: DatosFormulario, catalogo: Paquete[]): ResultadoConfirmacion {
  let items;
  try {
    // Tope de negocio (hallazgo HIGH de security-reviewer): el campo llega serializado desde
    // el cliente, sin el merge-por-paqueteId de agregarAlCarrito; sin cota, un carrito
    // fabricado a mano con miles de líneas dispara un insert masivo en Supabase.
    items = ItemCarrito.array().max(50).parse(JSON.parse(datos.items));
  } catch {
    return { ok: false, mensaje: "El carrito no es válido, vuelve a armarlo desde el catálogo" };
  }
  try {
    const lineas = lineasDelCarrito({ items }, catalogo);
    // El carrito llega serializado desde el cliente (hidden field/querystring): puede estar
    // obsoleto o manipulado, así que la disponibilidad se revalida igual que al agregar
    // (lineasDelCarrito no la chequea, solo agregarAlCarrito — H-02 Regla 6).
    const noDisponible = lineas.find((linea) => !linea.paquete.disponible);
    if (noDisponible) {
      throw new PaqueteNoDisponibleError(noDisponible.paquete.nombre);
    }
    const orden = construirOrden(lineas, { nombre: datos.nombre, email: datos.email, empresa: datos.empresa });
    return { ok: true, orden };
  } catch (error) {
    return { ok: false, mensaje: error instanceof Error ? error.message : "No se pudo confirmar el pedido" };
  }
}
