import { describe, expect, it } from "vitest";
import { guardarOrdenActual, obtenerOrdenActual } from "@/lib/pedido/fuente";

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

describe("guardarOrdenActual / obtenerOrdenActual (DATOS_MODO=memoria por defecto en pruebas)", () => {
  it("guarda y lee la misma orden", async () => {
    const { id } = await guardarOrdenActual(ordenDePrueba());

    const orden = await obtenerOrdenActual(id);

    expect(orden?.contacto).toEqual(ordenDePrueba().contacto);
    expect(orden?.items).toEqual(ordenDePrueba().items);
  });

  it("devuelve null para un id que no existe", async () => {
    expect(await obtenerOrdenActual("00000000-0000-0000-0000-000000000000")).toBeNull();
  });
});
