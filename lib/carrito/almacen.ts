import { Carrito } from "@/lib/carrito/carrito";

const CLAVE = "taskflow-carrito";
const CARRITO_VACIO: Carrito = { items: [] };

/** Lee el carrito de localStorage (H-02: vive 100% en el cliente). Nunca lanza. */
export function leerCarrito(): Carrito {
  if (typeof window === "undefined") {
    return CARRITO_VACIO;
  }
  const crudo = window.localStorage.getItem(CLAVE);
  if (!crudo) {
    return CARRITO_VACIO;
  }
  try {
    const resultado = Carrito.safeParse(JSON.parse(crudo));
    return resultado.success ? resultado.data : CARRITO_VACIO;
  } catch {
    return CARRITO_VACIO;
  }
}

export function guardarCarrito(carrito: Carrito): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(CLAVE, JSON.stringify(carrito));
}
