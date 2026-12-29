import { describe, expect, it } from "vitest";
import { responderAsesor } from "../../asesor/asesor";
import { modeloGuionado } from "../../asesor/modelos";

describe("responderAsesor", () => {
  it("devuelve la primera respuesta si ya cumple las reglas", async () => {
    const modelo = modeloGuionado(["El Sprint de diagnóstico Manufactura va de 29 a 2000 USD."]);

    const resultado = await responderAsesor(modelo, "¿Cuánto cuesta el sprint de Manufactura?");

    expect(resultado.tipo).toBe("respuesta");
    if (resultado.tipo === "respuesta") {
      expect(resultado.texto).toContain("29 a 2000 USD");
    }
  });

  it("reintenta una vez con [Control interno] si la primera respuesta viola una regla, y usa la segunda si ya cumple", async () => {
    const modelo = modeloGuionado([
      "El Sprint de diagnóstico Manufactura cuesta 15 USD.", // V1: precio inventado
      "El Sprint de diagnóstico Manufactura va de 29 a 2000 USD.", // corregido
    ]);

    const resultado = await responderAsesor(modelo, "¿Cuánto cuesta?");

    expect(resultado.tipo).toBe("respuesta");
    if (resultado.tipo === "respuesta") {
      expect(resultado.texto).toContain("29 a 2000 USD");
    }
  });

  it("escala a un humano si la respuesta vuelve a violar una regla después del reintento", async () => {
    const modelo = modeloGuionado([
      "El Sprint de diagnóstico Manufactura cuesta 15 USD.",
      "El Sprint de diagnóstico Manufactura cuesta 20 USD.",
    ]);

    const resultado = await responderAsesor(modelo, "¿Cuánto cuesta?");

    expect(resultado.tipo).toBe("escalado");
    if (resultado.tipo === "escalado") {
      expect(resultado.mensaje.length).toBeGreaterThan(0);
      expect(resultado.motivo).toContain("V1");
    }
  });
});
