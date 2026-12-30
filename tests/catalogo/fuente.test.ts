import { describe, expect, it } from "vitest";
import { obtenerCatalogoActual } from "@/lib/catalogo/fuente";
import { cargarCatalogoMemoria } from "@/lib/catalogo/datos-memoria";

describe("obtenerCatalogoActual", () => {
  it("con DATOS_MODO=memoria (por defecto en pruebas) devuelve el fixture en memoria", async () => {
    const catalogo = await obtenerCatalogoActual();
    expect(catalogo).toEqual(cargarCatalogoMemoria());
  });
});
