export class CredencialesInvalidasError extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = "CredencialesInvalidasError";
  }
}
