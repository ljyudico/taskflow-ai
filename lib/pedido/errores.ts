/** Errores de pedido: tipados aparte para no acoplar las pruebas al texto exacto del mensaje. */

export class CarritoVacioError extends Error {
  constructor() {
    super("No se puede confirmar la solicitud con el carrito vacío");
    this.name = "CarritoVacioError";
  }
}

export class ContactoInvalidoError extends Error {
  constructor(detalle: string) {
    super(`Datos de contacto inválidos: ${detalle}`);
    this.name = "ContactoInvalidoError";
  }
}

export class TransicionInvalidaError extends Error {
  constructor(estadoActual: string) {
    super(`No se puede aprobar ni rechazar una orden en estado "${estadoActual}"`);
    this.name = "TransicionInvalidaError";
  }
}

export class FechaInvalidaError extends Error {
  constructor() {
    super("la fecha de referencia ('ahora') no es válida");
    this.name = "FechaInvalidaError";
  }
}
