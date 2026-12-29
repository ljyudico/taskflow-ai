import { describe, expect, it } from "vitest";
import { cargarCatalogo } from "../../asesor/catalogo";

describe("cargarCatalogo", () => {
  it("carga asesor/catalogo.json y valida cada paquete con el schema de lib/catalogo", () => {
    const catalogo = cargarCatalogo();

    expect(catalogo.length).toBeGreaterThanOrEqual(9);
    expect(catalogo.every((p) => typeof p.nombre === "string" && p.nombre.length > 0)).toBe(true);
  });

  it("incluye al menos un paquete no disponible (para la regla V4 de no ofrecer agotados)", () => {
    const catalogo = cargarCatalogo();

    expect(catalogo.some((p) => !p.disponible)).toBe(true);
  });

  it("todo paquete de escalón implementación o licencia no tiene precio fijo (cotización según alcance)", () => {
    const catalogo = cargarCatalogo();
    const sinPrecioFijo = catalogo.filter((p) => p.escalon !== "sprint_diagnostico");

    expect(sinPrecioFijo.length).toBeGreaterThan(0);
    expect(sinPrecioFijo.every((p) => p.precioDesde === null && p.precioHasta === null)).toBe(true);
  });
});

