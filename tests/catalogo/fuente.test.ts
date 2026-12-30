import { describe, expect, it } from "vitest";
import { obtenerCatalogoActual, obtenerVentasAgregadasActuales } from "@/lib/catalogo/fuente";
import { cargarCatalogoMemoria, cargarVentasAgregadasMemoria } from "@/lib/catalogo/datos-memoria";

describe("obtenerCatalogoActual", () => {
  it("con DATOS_MODO=memoria (por defecto en pruebas) devuelve el fixture en memoria", async () => {
    const catalogo = await obtenerCatalogoActual();
    expect(catalogo).toEqual(cargarCatalogoMemoria());
  });
});

describe("obtenerVentasAgregadasActuales", () => {
  it("con DATOS_MODO=memoria (por defecto en pruebas) devuelve el ranking fijo en memoria", async () => {
    const ranking = await obtenerVentasAgregadasActuales();
    expect(ranking).toEqual(cargarVentasAgregadasMemoria());
  });
});
