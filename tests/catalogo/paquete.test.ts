import { describe, expect, it } from "vitest";
import { Paquete } from "@/lib/catalogo/paquete";

function datosBase() {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    nombre: "Sprint de diagnóstico Manufactura",
    vertical: "manufactura" as const,
    escalon: "sprint_diagnostico" as const,
    descripcion: "Diagnóstico inicial de automatización.",
    precioDesde: 29,
    precioHasta: 2000,
    moneda: "USD" as const,
    disponible: true,
  };
}

describe("Paquete", () => {
  it("acepta Sprint de diagnóstico con un rango de precio completo y válido", () => {
    expect(() => Paquete.parse(datosBase())).not.toThrow();
  });

  it("rechaza Implementación o Licencia con un precio fijo cargado", () => {
    expect(() => Paquete.parse({ ...datosBase(), escalon: "implementacion", precioDesde: 100 })).toThrow();
    expect(() =>
      Paquete.parse({ ...datosBase(), escalon: "licencia", precioDesde: null, precioHasta: 100 }),
    ).toThrow();
  });

  it("acepta Implementación o Licencia sin precio (cotización según alcance)", () => {
    expect(() =>
      Paquete.parse({ ...datosBase(), escalon: "implementacion", precioDesde: null, precioHasta: null }),
    ).not.toThrow();
  });

  it("rechaza Sprint de diagnóstico con solo un extremo del rango cargado", () => {
    expect(() => Paquete.parse({ ...datosBase(), precioDesde: 29, precioHasta: null })).toThrow();
    expect(() => Paquete.parse({ ...datosBase(), precioDesde: null, precioHasta: 2000 })).toThrow();
  });

  it("rechaza Sprint de diagnóstico con precioDesde mayor que precioHasta", () => {
    expect(() => Paquete.parse({ ...datosBase(), precioDesde: 2000, precioHasta: 29 })).toThrow();
  });

  it("rechaza un precioDesde o precioHasta Infinity (hallazgo security-reviewer: .positive() no basta, Infinity > 0 es true)", () => {
    expect(() => Paquete.parse({ ...datosBase(), precioDesde: Infinity })).toThrow();
    expect(() => Paquete.parse({ ...datosBase(), precioHasta: Infinity })).toThrow();
  });
});
