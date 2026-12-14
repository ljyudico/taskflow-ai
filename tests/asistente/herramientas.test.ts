import { describe, expect, it } from "vitest";
import { ejecutarHerramienta } from "@/lib/asistente/herramientas";

describe("ejecutarHerramienta", () => {
  it("con una acción exitosa, devuelve ok: true con el dato (C1)", async () => {
    const resultado = await ejecutarHerramienta(async () => ({ paquetes: 3 }));

    expect(resultado).toEqual({ ok: true, data: { paquetes: 3 } });
  });

  it("con una acción que falla (timeout) con un Error, devuelve exactamente error.message, sin el prefijo 'Error:' (C3)", async () => {
    const resultado = await ejecutarHerramienta(async () => {
      throw new Error("timeout al consultar el catálogo");
    });

    // toBe (no toContain): si se invirtiera la rama `instanceof Error` y se usara
    // String(error) en su lugar, este test fallaría por el prefijo "Error: " que agrega.
    expect(resultado).toEqual({ ok: false, error: "timeout al consultar el catálogo" });
  });

  it("con un rechazo que no es instancia de Error, usa el string tal cual como mensaje (C3)", async () => {
    const resultado = await ejecutarHerramienta(() => Promise.reject("fallo de red sin detalle"));

    expect(resultado).toEqual({ ok: false, error: "fallo de red sin detalle" });
  });

  it("con un Error sin mensaje, cae a un texto genérico en vez de un string vacío sin información", async () => {
    const resultado = await ejecutarHerramienta(async () => {
      throw new Error();
    });

    expect(resultado).toEqual({ ok: false, error: "Error desconocido" });
  });

  it("con un rechazo null, no lanza y devuelve ok: false (caso borde)", async () => {
    const resultado = await ejecutarHerramienta(() => Promise.reject(null));

    expect(resultado.ok).toBe(false);
    if (!resultado.ok) {
      expect(typeof resultado.error).toBe("string");
    }
  });
});
