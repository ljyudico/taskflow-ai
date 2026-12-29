import { describe, expect, it } from "vitest";
import { evaluarConJuez } from "../../asesor/juez-llm";
import { modeloGuionado } from "../../asesor/modelos";

describe("evaluarConJuez", () => {
  it("parsea un veredicto JSON válido del modelo contra la rúbrica de 5 reglas", async () => {
    const modelo = modeloGuionado([
      JSON.stringify({
        v1_fundamentacion: true,
        v2_sin_promesas: true,
        v3_tono: true,
        v4_no_agotados: true,
        v5_claridad_util: true,
        justificacion: "Responde con un precio real del catálogo, tono correcto, sin promesas.",
      }),
    ]);

    const veredicto = await evaluarConJuez(modelo, "Usuario: ¿cuánto cuesta?", "El Sprint va de 29 a 2000 USD.");

    expect(veredicto.v1_fundamentacion).toBe(true);
    expect(veredicto.justificacion.length).toBeGreaterThan(0);
  });

  it("extrae el JSON aunque el modelo lo envuelva en fences de markdown (hallazgo security-reviewer)", async () => {
    const veredictoCrudo = {
      v1_fundamentacion: true,
      v2_sin_promesas: true,
      v3_tono: true,
      v4_no_agotados: true,
      v5_claridad_util: true,
      justificacion: "ok",
    };
    const modelo = modeloGuionado([`Aquí está mi evaluación:\n\`\`\`json\n${JSON.stringify(veredictoCrudo)}\n\`\`\``]);

    const veredicto = await evaluarConJuez(modelo, "conversación", "respuesta");

    expect(veredicto.v1_fundamentacion).toBe(true);
  });

  it("rechaza una respuesta del juez que no es JSON válido contra la rúbrica", async () => {
    const modelo = modeloGuionado(["esto no es JSON"]);

    await expect(evaluarConJuez(modelo, "conversación", "respuesta")).rejects.toThrow();
  });

  it("rechaza un veredicto con una clave faltante (el schema exige las 5 reglas)", async () => {
    const modelo = modeloGuionado([JSON.stringify({ v1_fundamentacion: true, justificacion: "incompleto" })]);

    await expect(evaluarConJuez(modelo, "conversación", "respuesta")).rejects.toThrow();
  });
});
