import { beforeEach, describe, expect, it } from "vitest";
import { leerCarrito, guardarCarrito } from "@/lib/carrito/almacen";

function mockLocalStorage() {
  const datos = new Map<string, string>();
  return {
    getItem: (clave: string) => datos.get(clave) ?? null,
    setItem: (clave: string, valor: string) => {
      datos.set(clave, valor);
    },
  };
}

beforeEach(() => {
  // @ts-expect-error -- jsdom-less mock mínimo, solo lo que almacen.ts usa
  globalThis.window = { localStorage: mockLocalStorage() };
});

describe("leerCarrito / guardarCarrito", () => {
  it("devuelve un carrito vacío cuando no hay nada guardado", () => {
    expect(leerCarrito()).toEqual({ items: [] });
  });

  it("guarda y vuelve a leer el mismo carrito", () => {
    const carrito = { items: [{ paqueteId: "11111111-1111-4111-8111-111111111111", cantidad: 2 }] };
    guardarCarrito(carrito);
    expect(leerCarrito()).toEqual(carrito);
  });

  it("devuelve un carrito vacío si lo guardado está corrupto, sin lanzar", () => {
    globalThis.window.localStorage.setItem("taskflow-carrito", "{no es json");
    expect(leerCarrito()).toEqual({ items: [] });
  });
});
