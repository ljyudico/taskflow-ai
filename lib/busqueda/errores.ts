export class ConsultaInvalidaError extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = "ConsultaInvalidaError";
  }
}
