export class ExpedienteInvalidoError extends Error {
  constructor(detalle: string) {
    super(`Expediente inválido: ${detalle}`);
    this.name = "ExpedienteInvalidoError";
  }
}
