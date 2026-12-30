import { describe, expect, it } from "vitest";
import { guardarOrdenMemoria, obtenerOrdenMemoria } from "@/lib/pedido/datos-memoria";

function ordenDePrueba() {
  return {
    estado: "pendiente_contacto" as const,
    contacto: { nombre: "Ana Pérez", email: "ana@empresa.com", empresa: "Empresa SA" },
    items: [
      {
        paqueteId: "11111111-1111-4111-8111-111111111111",
        nombre: "Sprint de diagnóstico Manufactura",
        vertical: "manufactura" as const,
        escalon: "sprint_diagnostico" as const,
        cantidad: 1,
        subtotal: 100,
      },
    ],
    totalOrientativo: 100,
  };
}

describe("guardarOrdenMemoria / obtenerOrdenMemoria", () => {
  it("guarda una orden y la devuelve después por su id", () => {
    const { id, creadoEn } = guardarOrdenMemoria(ordenDePrueba());

    const orden = obtenerOrdenMemoria(id);

    expect(orden).toEqual({ ...ordenDePrueba(), id, creadoEn });
  });

  it("devuelve null para un id que no existe, sin lanzar", () => {
    expect(obtenerOrdenMemoria("00000000-0000-0000-0000-000000000000")).toBeNull();
  });

  it("cada orden guardada recibe un id distinto", () => {
    const a = guardarOrdenMemoria(ordenDePrueba());
    const b = guardarOrdenMemoria(ordenDePrueba());
    expect(a.id).not.toBe(b.id);
  });
});
