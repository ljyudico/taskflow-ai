import { describe, expect, it } from "vitest";
import {
  agregarAlCarrito,
  lineasDelCarrito,
  totalCarrito,
  quitarDelCarrito,
  actualizarCantidadEnCarrito,
  type Carrito,
} from "@/lib/carrito/carrito";
import { PaqueteNoDisponibleError, PaqueteNoEncontradoError } from "@/lib/carrito/errores";
import type { Paquete } from "@/lib/catalogo/paquete";

function crearPaquete(overrides: Partial<Paquete> = {}): Paquete {
  return {
    id: "11111111-1111-1111-1111-111111111111",
    nombre: "Sprint de diagnóstico Manufactura",
    vertical: "manufactura",
    escalon: "sprint_diagnostico",
    descripcion: "Diagnóstico inicial de automatización.",
    precioDesde: 29,
    precioHasta: 2000,
    moneda: "USD",
    disponible: true,
    ...overrides,
  };
}

describe("agregarAlCarrito", () => {
  it("agrega una línea nueva con cantidad 1 por defecto", () => {
    const paquete = crearPaquete();
    const carrito = agregarAlCarrito({ items: [] }, paquete);
    expect(carrito.items).toEqual([{ paqueteId: paquete.id, cantidad: 1 }]);
  });

  it("incrementa la cantidad de la línea existente en vez de duplicarla (C4)", () => {
    const paquete = crearPaquete();
    let carrito = agregarAlCarrito({ items: [] }, paquete);
    carrito = agregarAlCarrito(carrito, paquete);
    expect(carrito.items).toEqual([{ paqueteId: paquete.id, cantidad: 2 }]);
  });

  it("bloquea agregar un paquete no disponible y deja el carrito original sin cambios (C3 adaptado)", () => {
    const original: Carrito = { items: [] };
    const paquete = crearPaquete({ disponible: false });
    expect(() => agregarAlCarrito(original, paquete)).toThrow(PaqueteNoDisponibleError);
    expect(original.items).toEqual([]);
  });

  it("rechaza una cantidad de 0 o negativa en vez de crear una línea fantasma", () => {
    const carrito: Carrito = { items: [] };
    const paquete = crearPaquete();
    expect(() => agregarAlCarrito(carrito, paquete, 0)).toThrow(RangeError);
    expect(() => agregarAlCarrito(carrito, paquete, -5)).toThrow(RangeError);
  });

  it("rechaza una cantidad fraccionaria o NaN (el contrato de ItemCarrito exige entero)", () => {
    const carrito: Carrito = { items: [] };
    const paquete = crearPaquete();
    expect(() => agregarAlCarrito(carrito, paquete, 1.5)).toThrow(RangeError);
    expect(() => agregarAlCarrito(carrito, paquete, Number.NaN)).toThrow(RangeError);
  });

  it("agrega dos paquetes distintos como líneas separadas, sin agruparlos entre sí (hueco de mutación: un `find` que no discrimine por id pasaría igual con un solo paquete repetido)", () => {
    const p1 = crearPaquete({ id: "11111111-1111-1111-1111-111111111111" });
    const p2 = crearPaquete({
      id: "22222222-2222-2222-2222-222222222222",
      nombre: "Sprint de diagnóstico Agroindustria",
      vertical: "agroindustria",
    });

    let carrito = agregarAlCarrito({ items: [] }, p1);
    carrito = agregarAlCarrito(carrito, p2);

    expect(carrito.items).toEqual([
      { paqueteId: p1.id, cantidad: 1 },
      { paqueteId: p2.id, cantidad: 1 },
    ]);
  });
});

describe("quitarDelCarrito", () => {
  it("quita la línea del paquete indicado y deja las demás sin cambios (Regla 7, H-02)", () => {
    const carrito: Carrito = {
      items: [
        { paqueteId: "11111111-1111-1111-1111-111111111111", cantidad: 2 },
        { paqueteId: "22222222-2222-2222-2222-222222222222", cantidad: 1 },
      ],
    };

    const resultado = quitarDelCarrito(carrito, "11111111-1111-1111-1111-111111111111");

    expect(resultado.items).toEqual([{ paqueteId: "22222222-2222-2222-2222-222222222222", cantidad: 1 }]);
  });

  it("no cambia el carrito si el paqueteId no está presente (idempotente)", () => {
    const carrito: Carrito = { items: [{ paqueteId: "11111111-1111-1111-1111-111111111111", cantidad: 1 }] };

    const resultado = quitarDelCarrito(carrito, "99999999-9999-9999-9999-999999999999");

    expect(resultado.items).toEqual(carrito.items);
  });
});

describe("actualizarCantidadEnCarrito", () => {
  it("actualiza la cantidad de la línea existente cuando la nueva cantidad es mayor que 0", () => {
    const carrito: Carrito = { items: [{ paqueteId: "11111111-1111-1111-1111-111111111111", cantidad: 1 }] };

    const resultado = actualizarCantidadEnCarrito(carrito, "11111111-1111-1111-1111-111111111111", 5);

    expect(resultado.items).toEqual([{ paqueteId: "11111111-1111-1111-1111-111111111111", cantidad: 5 }]);
  });

  it("baja la cantidad a 0 y elimina la línea en vez de dejarla con cantidad <= 0 (Regla 7)", () => {
    const carrito: Carrito = {
      items: [
        { paqueteId: "11111111-1111-1111-1111-111111111111", cantidad: 2 },
        { paqueteId: "22222222-2222-2222-2222-222222222222", cantidad: 1 },
      ],
    };

    const resultado = actualizarCantidadEnCarrito(carrito, "11111111-1111-1111-1111-111111111111", 0);

    expect(resultado.items).toEqual([{ paqueteId: "22222222-2222-2222-2222-222222222222", cantidad: 1 }]);
  });

  it("una cantidad negativa también elimina la línea (Regla 7: nunca cantidad <= 0)", () => {
    const carrito: Carrito = { items: [{ paqueteId: "11111111-1111-1111-1111-111111111111", cantidad: 2 }] };

    const resultado = actualizarCantidadEnCarrito(carrito, "11111111-1111-1111-1111-111111111111", -3);

    expect(resultado.items).toEqual([]);
  });

  it("lanza PaqueteNoEncontradoError si el paqueteId no está en el carrito y la cantidad es positiva", () => {
    const carrito: Carrito = { items: [] };

    expect(() => actualizarCantidadEnCarrito(carrito, "11111111-1111-1111-1111-111111111111", 2)).toThrow(
      PaqueteNoEncontradoError,
    );
  });

  it("rechaza una cantidad positiva fraccionaria o NaN en vez de aceptarla (mismo contrato que agregarAlCarrito)", () => {
    const carrito: Carrito = { items: [{ paqueteId: "11111111-1111-1111-1111-111111111111", cantidad: 1 }] };

    expect(() => actualizarCantidadEnCarrito(carrito, "11111111-1111-1111-1111-111111111111", 1.5)).toThrow(
      RangeError,
    );
    expect(() => actualizarCantidadEnCarrito(carrito, "11111111-1111-1111-1111-111111111111", Number.NaN)).toThrow(
      RangeError,
    );
  });
});

describe("lineasDelCarrito", () => {
  it("no agrupa paquetes distintos aunque compartan escalón (C2)", () => {
    const p1 = crearPaquete({ id: "11111111-1111-1111-1111-111111111111" });
    const p2 = crearPaquete({
      id: "22222222-2222-2222-2222-222222222222",
      nombre: "Sprint de diagnóstico Agroindustria",
      vertical: "agroindustria",
    });
    const carrito: Carrito = {
      items: [
        { paqueteId: p1.id, cantidad: 1 },
        { paqueteId: p2.id, cantidad: 1 },
      ],
    };

    const lineas = lineasDelCarrito(carrito, [p1, p2]);

    expect(lineas).toHaveLength(2);
    expect(lineas.map((l) => l.paquete.id)).toEqual([p1.id, p2.id]);
  });

  it("calcula el subtotal numérico para Sprint de diagnóstico (C1)", () => {
    const paquete = crearPaquete({ precioDesde: 100 });
    const carrito: Carrito = { items: [{ paqueteId: paquete.id, cantidad: 2 }] };

    const lineas = lineasDelCarrito(carrito, [paquete]);

    expect(lineas).toHaveLength(1);
    expect(lineas[0]?.subtotal).toBe(200);
  });

  it("deja el subtotal en null para Implementación y Licencia (Regla 5)", () => {
    const paquete = crearPaquete({ escalon: "licencia", precioDesde: null, precioHasta: null });
    const carrito: Carrito = { items: [{ paqueteId: paquete.id, cantidad: 1 }] };

    const lineas = lineasDelCarrito(carrito, [paquete]);

    expect(lineas).toHaveLength(1);
    expect(lineas[0]?.subtotal).toBeNull();
  });

  it("deja el subtotal en null para Licencia aunque tenga precioDesde/precioHasta cargados (hueco de mutación: solo chequear null no basta)", () => {
    const paquete = crearPaquete({ escalon: "licencia", precioDesde: 1000, precioHasta: 5000 });
    const carrito: Carrito = { items: [{ paqueteId: paquete.id, cantidad: 1 }] };

    const lineas = lineasDelCarrito(carrito, [paquete]);

    expect(lineas[0]?.subtotal).toBeNull();
  });

  it("lanza PaqueteNoEncontradoError si el carrito referencia un paquete que ya no está en el catálogo", () => {
    const carrito: Carrito = { items: [{ paqueteId: "99999999-9999-9999-9999-999999999999", cantidad: 1 }] };
    expect(() => lineasDelCarrito(carrito, [])).toThrow(PaqueteNoEncontradoError);
  });
});

describe("totalCarrito", () => {
  it("suma solo las líneas con precio fijo y excluye las de cotización según alcance (C5)", () => {
    const sprint = crearPaquete({ id: "11111111-1111-1111-1111-111111111111", precioDesde: 100 });
    const licencia = crearPaquete({
      id: "22222222-2222-2222-2222-222222222222",
      escalon: "licencia",
      precioDesde: null,
      precioHasta: null,
    });
    const carrito: Carrito = {
      items: [
        { paqueteId: sprint.id, cantidad: 1 },
        { paqueteId: licencia.id, cantidad: 1 },
      ],
    };

    const lineas = lineasDelCarrito(carrito, [sprint, licencia]);

    expect(totalCarrito(lineas)).toBe(100);
  });

  it("suma 2 o más líneas con precio fijo, no solo la primera (hueco de mutación: un `reduce` que devuelva solo el primer subtotal pasaría igual con una sola línea numérica)", () => {
    const sprint1 = crearPaquete({ id: "11111111-1111-1111-1111-111111111111", precioDesde: 100 });
    const sprint2 = crearPaquete({
      id: "33333333-3333-4333-8333-333333333333",
      nombre: "Sprint de diagnóstico Finanzas/Fiscal",
      vertical: "finanzas_fiscal",
      precioDesde: 150,
    });
    const carrito: Carrito = {
      items: [
        { paqueteId: sprint1.id, cantidad: 1 },
        { paqueteId: sprint2.id, cantidad: 2 },
      ],
    };

    const lineas = lineasDelCarrito(carrito, [sprint1, sprint2]);

    expect(totalCarrito(lineas)).toBe(100 + 150 * 2);
  });
});
