import type { Carrito } from "@/lib/carrito/carrito";

/**
 * Se arma en servidor a partir del body ya validado de la petición (route.ts); el modelo
 * nunca lo construye ni lo puede sobrescribir (Regla 6 de H-06, v3): solo pasa los
 * argumentos de negocio de cada herramienta (texto de búsqueda, id de paquete, cantidad).
 */
export type ContextoAgente = {
  conversacionId: string;
  carrito: Carrito;
};
