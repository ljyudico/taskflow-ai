export class SenalesInvalidasError extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = "SenalesInvalidasError";
  }
}
