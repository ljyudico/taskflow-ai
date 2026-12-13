export class LoteInvalidoError extends Error {
  constructor(detalle: string) {
    super(`Lote de conciliación inválido: ${detalle}`);
    this.name = "LoteInvalidoError";
  }
}
