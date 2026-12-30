import { describe, expect, it } from "vitest";
import { cargarCatalogoMemoria, cargarVentasAgregadasMemoria } from "@/lib/catalogo/datos-memoria";

describe("cargarCatalogoMemoria", () => {
  it("devuelve un catálogo válido con las 3 verticales y los 3 escalones", () => {
    const catalogo = cargarCatalogoMemoria();

    expect(catalogo.length).toBeGreaterThan(0);
    const verticales = new Set(catalogo.map((p) => p.vertical));
    expect(verticales).toEqual(new Set(["manufactura", "agroindustria", "finanzas_fiscal"]));
    const escalones = new Set(catalogo.map((p) => p.escalon));
    expect(escalones).toEqual(new Set(["sprint_diagnostico", "implementacion", "licencia"]));
  });

  it("incluye al menos un paquete no disponible, para poder probar ese estado", () => {
    const catalogo = cargarCatalogoMemoria();
    expect(catalogo.some((p) => !p.disponible)).toBe(true);
  });
});

describe("cargarVentasAgregadasMemoria", () => {
  it("devuelve un ranking no vacío, ordenado de mayor a menor cantidadVendida", () => {
    const ranking = cargarVentasAgregadasMemoria();

    expect(ranking.length).toBeGreaterThan(0);
    const cantidades = ranking.map((v) => v.cantidadVendida);
    expect(cantidades).toEqual([...cantidades].sort((a, b) => b - a));
  });

  it("solo referencia paqueteId que existen en el catálogo de memoria", () => {
    const idsDelCatalogo = new Set(cargarCatalogoMemoria().map((p) => p.id));
    for (const venta of cargarVentasAgregadasMemoria()) {
      expect(idsDelCatalogo.has(venta.paqueteId)).toBe(true);
    }
  });
});
