import { describe, expect, it } from "vitest";
import { validarConsulta } from "@/lib/busqueda/consulta";
import { ConsultaInvalidaError } from "@/lib/busqueda/errores";

describe("validarConsulta", () => {
  it("acepta una consulta con al menos 3 caracteres (C4)", () => {
    const resultado = validarConsulta({ texto: "automatizar mantenimiento predictivo" });

    expect(resultado).toEqual({ texto: "automatizar mantenimiento predictivo" });
  });

  it("rechaza una consulta vacía (C4)", () => {
    expect(() => validarConsulta({ texto: "" })).toThrow(ConsultaInvalidaError);
  });

  it("rechaza una consulta de menos de 3 caracteres (C4)", () => {
    expect(() => validarConsulta({ texto: "ia" })).toThrow(ConsultaInvalidaError);
  });

  it("acepta una consulta de exactamente 3 caracteres, el mínimo permitido (C4)", () => {
    expect(validarConsulta({ texto: "sap" })).toEqual({ texto: "sap" });
  });

  it("rechaza una consulta de solo espacios (C4)", () => {
    expect(() => validarConsulta({ texto: "   " })).toThrow(ConsultaInvalidaError);
  });

  it("rechaza cuando falta el campo texto por completo (C4)", () => {
    expect(() => validarConsulta({})).toThrow(ConsultaInvalidaError);
  });

  it("rechaza una consulta de más de 300 caracteres (hallazgo MEDIUM de security-reviewer)", () => {
    expect(() => validarConsulta({ texto: "a".repeat(301) })).toThrow(ConsultaInvalidaError);
  });

  it("acepta una consulta de exactamente 300 caracteres, el máximo permitido", () => {
    expect(validarConsulta({ texto: "a".repeat(300) })).toEqual({ texto: "a".repeat(300) });
  });
});
