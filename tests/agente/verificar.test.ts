import { describe, expect, it } from "vitest";
import { respuestaFundamentada } from "@/lib/agente/verificar";

describe("respuestaFundamentada (C6, Regla 8 de H-06)", () => {
  it("sin precios ni cifras en el texto, se considera fundamentada (nada que verificar)", () => {
    expect(respuestaFundamentada("¿En qué vertical te puedo ayudar?", [])).toBe(true);
  });

  it("con un precio que sí aparece en los resultados reales de una herramienta, es fundamentada", () => {
    const resultados = [{ ok: true, data: { precioDesde: 29, precioHasta: 2000 } }];

    expect(respuestaFundamentada("El sprint cuesta desde $29.", resultados)).toBe(true);
  });

  it("con un precio que no aparece en ningún resultado real, no es fundamentada", () => {
    const resultados = [{ ok: true, data: { precioDesde: 29, precioHasta: 2000 } }];

    expect(respuestaFundamentada("El sprint cuesta desde $999999.", resultados)).toBe(false);
  });

  it("con un precio inventado y ningún resultado de herramienta todavía, no es fundamentada", () => {
    expect(respuestaFundamentada("Ese paquete cuesta $500.", [])).toBe(false);
  });

  it("un precio inventado no se cuela por coincidir con dígitos de un UUID del resultado (hallazgo HIGH de security-reviewer)", () => {
    const resultados = [
      { ok: true, data: { id: "a1111111-1111-4111-8111-111111111101", precioDesde: 29, precioHasta: 2000 } },
    ];

    // 1111 no es un precio real, pero es substring literal del UUID de arriba: sin excluir los
    // UUIDs de la comparación, esto "fundamentaba" cualquier cifra que calzara por casualidad.
    expect(respuestaFundamentada("Ese paquete cuesta $1111.", resultados)).toBe(false);
  });

  it("no exige que el id del paquete citado en el texto aparezca como 'cifra'", () => {
    const resultados = [{ ok: true, data: { id: "a1111111-1111-4111-8111-111111111101", precioDesde: 29 } }];

    expect(
      respuestaFundamentada("El paquete a1111111-1111-4111-8111-111111111101 cuesta desde $29.", resultados),
    ).toBe(true);
  });
});
