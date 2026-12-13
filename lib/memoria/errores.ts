export class PreferenciasInvalidasError extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = "PreferenciasInvalidasError";
  }
}
