import { describe, expect, it } from "vitest";
import { obtenerCatalogo, obtenerVentasAgregadas } from "@/lib/catalogo/repositorio";

type FilaCruda = Record<string, unknown>;

// Doble de prueba mínimo del cliente de Supabase: solo implementa la parte de la API
// fluida que obtenerCatalogo() realmente usa (.from().select()).
function clienteFalso(resultado: { data: FilaCruda[] | null; error: { message: string } | null }) {
  return {
    from() {
      return {
        select() {
          return Promise.resolve(resultado);
        },
      };
    },
  } as never;
}

function filaValida(overrides: Partial<FilaCruda> = {}): FilaCruda {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    nombre: "Sprint de diagnóstico Manufactura",
    vertical: "manufactura",
    escalon: "sprint_diagnostico",
    descripcion: "Diagnóstico inicial.",
    // PostgREST devuelve "numeric" como string, no como number: la prueba usa el
    // formato real para no enmascarar el bug (ya encontrado una vez) de no convertirlo.
    precio_desde: "29.00",
    precio_hasta: "2000.00",
    moneda: "USD",
    disponible: true,
    ...overrides,
  };
}

describe("obtenerCatalogo", () => {
  it("mapea snake_case a camelCase, convierte los numeric (string) a number y valida con el schema Paquete", async () => {
    const catalogo = await obtenerCatalogo(clienteFalso({ data: [filaValida()], error: null }));

    expect(catalogo).toEqual([
      {
        id: "11111111-1111-4111-8111-111111111111",
        nombre: "Sprint de diagnóstico Manufactura",
        vertical: "manufactura",
        escalon: "sprint_diagnostico",
        descripcion: "Diagnóstico inicial.",
        precioDesde: 29,
        precioHasta: 2000,
        moneda: "USD",
        disponible: true,
      },
    ]);
  });

  it("devuelve una lista vacía si no hay filas, sin lanzar", async () => {
    const catalogo = await obtenerCatalogo(clienteFalso({ data: [], error: null }));
    expect(catalogo).toEqual([]);
  });

  it("devuelve una lista vacía si data es null (sin filas), sin lanzar", async () => {
    const catalogo = await obtenerCatalogo(clienteFalso({ data: null, error: null }));
    expect(catalogo).toEqual([]);
  });

  it("lanza un error genérico si Supabase devuelve un error, sin filtrar el detalle interno (security-reviewer, MEDIUM)", async () => {
    await expect(
      obtenerCatalogo(clienteFalso({ data: null, error: { message: "tabla no encontrada" } })),
    ).rejects.toThrow("No se pudo leer el catálogo");
    await expect(
      obtenerCatalogo(clienteFalso({ data: null, error: { message: "tabla no encontrada" } })),
    ).rejects.not.toThrow(/tabla no encontrada/);
  });

  it("lanza si una fila no cumple el schema Paquete (ej. un precio inconsistente llegó a la base)", async () => {
    const filaInvalida = filaValida({ escalon: "implementacion", precio_desde: 100 });
    await expect(obtenerCatalogo(clienteFalso({ data: [filaInvalida], error: null }))).rejects.toThrow();
  });
});

function clienteFalsoVentas(resultado: { data: Record<string, unknown>[] | null; error: { message: string } | null }) {
  return {
    from() {
      return {
        select() {
          return Promise.resolve(resultado);
        },
      };
    },
  } as never;
}

describe("obtenerVentasAgregadas", () => {
  it("suma cantidad por paquete_id y ordena de mayor a menor (Regla 7, H-13)", async () => {
    const paquete1 = "11111111-1111-4111-8111-111111111111";
    const paquete2 = "22222222-2222-4222-8222-222222222222";
    const ranking = await obtenerVentasAgregadas(
      clienteFalsoVentas({
        data: [
          { paquete_id: paquete1, cantidad: 2 },
          { paquete_id: paquete2, cantidad: 10 },
          { paquete_id: paquete1, cantidad: 3 },
        ],
        error: null,
      }),
    );

    expect(ranking).toEqual([
      { paqueteId: paquete2, cantidadVendida: 10 },
      { paqueteId: paquete1, cantidadVendida: 5 },
    ]);
  });

  it("devuelve una lista vacía si no hay órdenes todavía, sin lanzar", async () => {
    const ranking = await obtenerVentasAgregadas(clienteFalsoVentas({ data: [], error: null }));
    expect(ranking).toEqual([]);
  });

  it("lanza un error genérico si Supabase devuelve un error, sin filtrar el detalle interno", async () => {
    await expect(
      obtenerVentasAgregadas(clienteFalsoVentas({ data: null, error: { message: "tabla no encontrada" } })),
    ).rejects.toThrow("No se pudo leer las ventas agregadas");
  });
});
