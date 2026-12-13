export class TelemetriaInvalidaError extends Error {
  constructor(detalle: string) {
    super(`Telemetría inválida: ${detalle}`);
    this.name = "TelemetriaInvalidaError";
  }
}
