import { describe, expect, it } from "vitest";
import { construirSugerencias, type VentaAgregada } from "@/lib/catalogo/sugerencias";
import type { Paquete } from "@/lib/catalogo/paquete";
import type { Carrito } from "@/lib/carrito/carrito";

function paquete(parcial: Partial<Paquete> & Pick<Paquete, "id">): Paquete {
  return {
    nombre: "Paquete de prueba",
    vertical: "manufactura",
    escalon: "implementacion",
    descripcion: "Descripción de prueba.",
    precioDesde: null,
    precioHasta: null,
    moneda: "USD",
    disponible: true,
    ...parcial,
  };
}

const SPRINT_MANUFACTURA = paquete({ id: "11111111-1111-4111-8111-111111111111", vertical: "manufactura", escalon: "sprint_diagnostico" });
const IMPLEMENTACION_MANUFACTURA = paquete({ id: "22222222-2222-4222-8222-222222222222", vertical: "manufactura", escalon: "implementacion" });
const LICENCIA_AGRO = paquete({ id: "33333333-3333-4333-8333-333333333333", vertical: "agroindustria", escalon: "licencia" });
const SPRINT_FINANZAS = paquete({ id: "44444444-4444-4444-8444-444444444444", vertical: "finanzas_fiscal", escalon: "sprint_diagnostico" });
const IMPLEMENTACION_NO_DISPONIBLE = paquete({
  id: "55555555-5555-4555-8555-555555555555",
  vertical: "manufactura",
  escalon: "implementacion",
  disponible: false,
});

const CATALOGO = [SPRINT_MANUFACTURA, IMPLEMENTACION_MANUFACTURA, LICENCIA_AGRO, SPRINT_FINANZAS, IMPLEMENTACION_NO_DISPONIBLE];

function carritoCon(...paqueteIds: string[]): Carrito {
  return { items: paqueteIds.map((paqueteId) => ({ paqueteId, cantidad: 1 })) };
}

describe("construirSugerencias", () => {
  it("C1: con un paquete de Manufactura en el carrito, los relacionados van antes que más vendidos", () => {
    const masVendidos: VentaAgregada[] = [{ paqueteId: LICENCIA_AGRO.id, cantidadVendida: 50 }];

    const resultado = construirSugerencias({
      carrito: carritoCon(SPRINT_MANUFACTURA.id),
      catalogo: CATALOGO,
      masVendidos,
    });

    expect(resultado[0]?.id).toBe(IMPLEMENTACION_MANUFACTURA.id);
    expect(resultado.at(-1)?.id).toBe(LICENCIA_AGRO.id);
  });

  it("C2: con el carrito vacío, se muestran los más vendidos de mayor a menor, hasta 12", () => {
    const masVendidos: VentaAgregada[] = [
      { paqueteId: LICENCIA_AGRO.id, cantidadVendida: 50 },
      { paqueteId: SPRINT_FINANZAS.id, cantidadVendida: 10 },
    ];

    const resultado = construirSugerencias({ carrito: carritoCon(), catalogo: CATALOGO, masVendidos });

    expect(resultado.map((p) => p.id)).toEqual([LICENCIA_AGRO.id, SPRINT_FINANZAS.id]);
  });

  it("C3: sin ventas y con el carrito vacío, la lista resultante es vacía (no un error)", () => {
    const resultado = construirSugerencias({ carrito: carritoCon(), catalogo: CATALOGO, masVendidos: [] });

    expect(resultado).toEqual([]);
  });

  it("C4: un paquete ya presente en el carrito nunca aparece duplicado como sugerencia", () => {
    const masVendidos: VentaAgregada[] = [{ paqueteId: IMPLEMENTACION_MANUFACTURA.id, cantidadVendida: 50 }];

    const resultado = construirSugerencias({
      carrito: carritoCon(SPRINT_MANUFACTURA.id, IMPLEMENTACION_MANUFACTURA.id),
      catalogo: CATALOGO,
      masVendidos,
    });

    expect(resultado.some((p) => p.id === SPRINT_MANUFACTURA.id)).toBe(false);
    expect(resultado.some((p) => p.id === IMPLEMENTACION_MANUFACTURA.id)).toBe(false);
  });

  it("C5: un paquete con disponible = false nunca aparece como sugerencia", () => {
    const masVendidos: VentaAgregada[] = [{ paqueteId: IMPLEMENTACION_NO_DISPONIBLE.id, cantidadVendida: 999 }];

    const resultado = construirSugerencias({
      carrito: carritoCon(SPRINT_MANUFACTURA.id),
      catalogo: CATALOGO,
      masVendidos,
    });

    expect(resultado.some((p) => p.id === IMPLEMENTACION_NO_DISPONIBLE.id)).toBe(false);
  });

  it("usa similitud semántica (H-05) en vez del fallback por vertical/escalón cuando está disponible", () => {
    const resultado = construirSugerencias({
      carrito: carritoCon(SPRINT_MANUFACTURA.id),
      catalogo: CATALOGO,
      relacionadosSemanticos: [{ paquete: SPRINT_FINANZAS, similitud: 0.9 }],
      masVendidos: [],
    });

    expect(resultado.map((p) => p.id)).toEqual([SPRINT_FINANZAS.id]);
  });

  it("respeta el tope de MAXIMO_SUGERENCIAS (12)", () => {
    const catalogoGrande = Array.from({ length: 20 }, (_, i) =>
      paquete({ id: `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`, vertical: "finanzas_fiscal" }),
    );
    const masVendidos: VentaAgregada[] = catalogoGrande.map((p, i) => ({ paqueteId: p.id, cantidadVendida: 20 - i }));

    const resultado = construirSugerencias({ carrito: carritoCon(), catalogo: catalogoGrande, masVendidos });

    expect(resultado).toHaveLength(12);
  });
});
