import { describe, expect, it } from "vitest";
import { modeloGuionado } from "../../asesor/modelos";

describe("modeloGuionado", () => {
  it("devuelve las respuestas guionadas en orden, una por invoke", async () => {
    const modelo = modeloGuionado(["primera respuesta", "segunda respuesta"]);

    const r1 = await modelo.invoke("hola");
    const r2 = await modelo.invoke("hola de nuevo");

    expect(String(r1.content)).toBe("primera respuesta");
    expect(String(r2.content)).toBe("segunda respuesta");
  });
});
