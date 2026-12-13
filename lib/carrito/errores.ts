/** Errores del carrito: tipados aparte para no acoplar las pruebas al texto exacto del mensaje. */

export class PaqueteNoDisponibleError extends Error {
  constructor(nombrePaquete: string) {
    super(`El paquete "${nombrePaquete}" está marcado como no disponible para esta vertical`);
    this.name = "PaqueteNoDisponibleError";
  }
}

export class PaqueteNoEncontradoError extends Error {
  constructor(paqueteId: string) {
    super(`El paquete ${paqueteId} ya no existe en el catálogo`);
    this.name = "PaqueteNoEncontradoError";
  }
}
