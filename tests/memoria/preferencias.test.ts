import { describe, expect, it } from "vitest";
import { validarPreferencias } from "@/lib/memoria/preferencias";
import { PreferenciasInvalidasError } from "@/lib/memoria/errores";

describe("validarPreferencias", () => {
  it("acepta una vertical y un escalón válidos (C5)", () => {
    const resultado = validarPreferencias({ vertical: "manufactura", escalonInteres: "sprint_diagnostico" });

    expect(resultado).toEqual({ vertical: "manufactura", escalonInteres: "sprint_diagnostico" });
  });

  it("acepta vertical y escalón null cuando el cliente aún no tiene preferencia (C5)", () => {
    const resultado = validarPreferencias({ vertical: null, escalonInteres: null });

    expect(resultado).toEqual({ vertical: null, escalonInteres: null });
  });

  it("acepta una combinación parcial: vertical definida y escalonInteres aún null (hueco: solo se probaba ambos definidos o ambos null)", () => {
    const resultado = validarPreferencias({ vertical: "manufactura", escalonInteres: null });

    expect(resultado).toEqual({ vertical: "manufactura", escalonInteres: null });
  });

  it("acepta una combinación parcial: vertical null y escalonInteres definido (hueco: solo se probaba ambos definidos o ambos null)", () => {
    const resultado = validarPreferencias({ vertical: null, escalonInteres: "licencia" });

    expect(resultado).toEqual({ vertical: null, escalonInteres: "licencia" });
  });

  it("rechaza una vertical fuera de los enums de H-01 (C5)", () => {
    expect(() => validarPreferencias({ vertical: "logistica", escalonInteres: null })).toThrow(
      PreferenciasInvalidasError,
    );
  });

  it("rechaza un escalón fuera de los enums de H-01 (C5)", () => {
    expect(() => validarPreferencias({ vertical: null, escalonInteres: "soporte_premium" })).toThrow(
      PreferenciasInvalidasError,
    );
  });

  it("rechaza cuando falta el campo vertical por completo (C5)", () => {
    expect(() => validarPreferencias({ escalonInteres: null })).toThrow(PreferenciasInvalidasError);
  });

  it("rechaza cuando falta el campo escalonInteres por completo (C5)", () => {
    expect(() => validarPreferencias({ vertical: null })).toThrow(PreferenciasInvalidasError);
  });

  it("rechaza una entrada que no es un objeto (C5)", () => {
    expect(() => validarPreferencias(null)).toThrow(PreferenciasInvalidasError);
    expect(() => validarPreferencias("manufactura")).toThrow(PreferenciasInvalidasError);
  });
});
