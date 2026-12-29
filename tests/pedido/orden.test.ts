import { describe, expect, it } from "vitest";
import { construirOrden } from "@/lib/pedido/orden";
import { CarritoVacioError, ContactoInvalidoError } from "@/lib/pedido/errores";
import type { LineaCarrito } from "@/lib/carrito/carrito";
import type { Paquete } from "@/lib/catalogo/paquete";

function crearPaquete(overrides: Partial<Paquete> = {}): Paquete {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    nombre: "Sprint de diagnóstico Manufactura",
    vertical: "manufactura",
    escalon: "sprint_diagnostico",
    descripcion: "Diagnóstico inicial de automatización.",
    precioDesde: 100,
    precioHasta: 2000,
    moneda: "USD",
    disponible: true,
    ...overrides,
  };
}

function contactoValido() {
  return { nombre: "Ana Pérez", email: "ana@empresa.com", empresa: "Empresa SA" };
}

describe("construirOrden", () => {
  it("crea la orden con estado pendiente_contacto y el snapshot de cada línea (C1)", () => {
    const linea: LineaCarrito = { paquete: crearPaquete(), cantidad: 2, subtotal: 200 };

    const orden = construirOrden([linea], contactoValido());

    expect(orden.estado).toBe("pendiente_contacto");
    expect(orden.contacto).toEqual(contactoValido());
    expect(orden.items).toEqual([
      {
        paqueteId: linea.paquete.id,
        nombre: linea.paquete.nombre,
        vertical: linea.paquete.vertical,
        escalon: linea.paquete.escalon,
        cantidad: 2,
        subtotal: 200,
      },
    ]);
  });

  it("rechaza confirmar con el carrito vacío y no deja rastro de una orden a medias (C3)", () => {
    expect(() => construirOrden([], contactoValido())).toThrow(CarritoVacioError);
  });

  it("rechaza datos de contacto incompletos o con email inválido (C4)", () => {
    const linea: LineaCarrito = { paquete: crearPaquete(), cantidad: 1, subtotal: 100 };

    expect(() => construirOrden([linea], { nombre: "A", email: "no-es-email", empresa: "Empresa SA" })).toThrow(
      ContactoInvalidoError,
    );
    expect(() => construirOrden([linea], { nombre: "", email: "ana@empresa.com", empresa: "Empresa SA" })).toThrow(
      ContactoInvalidoError,
    );
  });

  it("rechaza un email inválido aislado, con nombre y empresa válidos (hueco de mutación: el test anterior usaba nombre:'A', inválido por sí solo, y enmascaraba si se quitara el .email())", () => {
    const linea: LineaCarrito = { paquete: crearPaquete(), cantidad: 1, subtotal: 100 };

    expect(() =>
      construirOrden([linea], { nombre: "Ana Pérez", email: "no-es-email", empresa: "Empresa SA" }),
    ).toThrow(ContactoInvalidoError);
  });

  it("rechaza una empresa inválida aislada, con nombre y email válidos (nunca probado antes)", () => {
    const linea: LineaCarrito = { paquete: crearPaquete(), cantidad: 1, subtotal: 100 };

    expect(() =>
      construirOrden([linea], { nombre: "Ana Pérez", email: "ana@empresa.com", empresa: "A" }),
    ).toThrow(ContactoInvalidoError);
  });

  it("rechaza un nombre de solo espacios, aunque cumpla el largo mínimo (boundary: min(2) no detecta texto vacío)", () => {
    const linea: LineaCarrito = { paquete: crearPaquete(), cantidad: 1, subtotal: 100 };

    expect(() =>
      construirOrden([linea], { nombre: "   ", email: "ana@empresa.com", empresa: "Empresa SA" }),
    ).toThrow(ContactoInvalidoError);
  });

  it("rechaza una empresa de solo espacios, aunque cumpla el largo mínimo (boundary: min(2) no detecta texto vacío)", () => {
    const linea: LineaCarrito = { paquete: crearPaquete(), cantidad: 1, subtotal: 100 };

    expect(() =>
      construirOrden([linea], { nombre: "Ana Pérez", email: "ana@empresa.com", empresa: "   " }),
    ).toThrow(ContactoInvalidoError);
  });

  it("calcula el total orientativo igual que totalCarrito: solo suma líneas con precio fijo (C5)", () => {
    const sprint: LineaCarrito = { paquete: crearPaquete(), cantidad: 1, subtotal: 100 };
    const licencia: LineaCarrito = {
      paquete: crearPaquete({
        id: "22222222-2222-4222-8222-222222222222",
        escalon: "licencia",
        precioDesde: null,
        precioHasta: null,
      }),
      cantidad: 1,
      subtotal: null,
    };

    const orden = construirOrden([sprint, licencia], contactoValido());

    expect(orden.totalOrientativo).toBe(100);
    expect(orden.items).toHaveLength(2);
  });

  it("suma 2 líneas con precio fijo en el total orientativo, no solo la primera", () => {
    const sprint1: LineaCarrito = { paquete: crearPaquete(), cantidad: 1, subtotal: 100 };
    const sprint2: LineaCarrito = {
      paquete: crearPaquete({
        id: "33333333-4333-4333-8333-333333333333",
        nombre: "Sprint de diagnóstico Finanzas/Fiscal",
        vertical: "finanzas_fiscal",
      }),
      cantidad: 1,
      subtotal: 150,
    };

    const orden = construirOrden([sprint1, sprint2], contactoValido());

    expect(orden.totalOrientativo).toBe(250);
  });

  it("nace en pendiente_aprobacion_humana si incluye un ítem de escalón licencia (H-03 v2, unifica EstadoOrden con H-09)", () => {
    const licencia: LineaCarrito = {
      paquete: crearPaquete({ escalon: "licencia", precioDesde: null, precioHasta: null }),
      cantidad: 1,
      subtotal: null,
    };

    const orden = construirOrden([licencia], contactoValido());

    expect(orden.estado).toBe("pendiente_aprobacion_humana");
  });
});
