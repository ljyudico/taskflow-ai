import { describe, expect, it } from "vitest";
import { textoPrecio } from "@/lib/catalogo/texto-precio";

describe("textoPrecio", () => {
  it("muestra el rango de precio para Sprint de diagnóstico", () => {
    expect(textoPrecio({ escalon: "sprint_diagnostico", precioDesde: 29, precioHasta: 2000, moneda: "USD" })).toBe(
      "$29–$2,000 USD/mes",
    );
  });

  it("muestra un solo valor cuando precioDesde y precioHasta son iguales", () => {
    expect(textoPrecio({ escalon: "sprint_diagnostico", precioDesde: 500, precioHasta: 500, moneda: "USD" })).toBe(
      "$500 USD/mes",
    );
  });

  it("nunca muestra una cifra para Implementación: siempre cotización según alcance", () => {
    expect(textoPrecio({ escalon: "implementacion", precioDesde: null, precioHasta: null, moneda: "USD" })).toBe(
      "Cotización según alcance",
    );
  });

  it("nunca muestra una cifra para Licencia: siempre cotización según alcance", () => {
    expect(textoPrecio({ escalon: "licencia", precioDesde: null, precioHasta: null, moneda: "USD" })).toBe(
      "Cotización según alcance",
    );
  });

  it("si Sprint de diagnóstico no tiene precio cargado, cae a cotización según alcance en vez de un hueco", () => {
    expect(textoPrecio({ escalon: "sprint_diagnostico", precioDesde: null, precioHasta: null, moneda: "USD" })).toBe(
      "Cotización según alcance",
    );
  });

  it("nunca muestra una cifra para Implementación aunque tenga precioDesde/precioHasta cargados (hueco de mutación: solo chequear null no basta)", () => {
    expect(textoPrecio({ escalon: "implementacion", precioDesde: 1000, precioHasta: 5000, moneda: "USD" })).toBe(
      "Cotización según alcance",
    );
  });

  it("nunca muestra una cifra para Licencia aunque tenga precioDesde/precioHasta cargados (hueco de mutación: solo chequear null no basta)", () => {
    expect(textoPrecio({ escalon: "licencia", precioDesde: 1000, precioHasta: 5000, moneda: "USD" })).toBe(
      "Cotización según alcance",
    );
  });
});
