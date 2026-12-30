import { describe, expect, it } from "vitest";
import { prepararOrdenDesdeFormulario } from "@/lib/pedido/confirmar";
import { cargarCatalogoMemoria } from "@/lib/catalogo/datos-memoria";

const catalogo = cargarCatalogoMemoria();
const paqueteDisponible = catalogo.find((p) => p.disponible && p.escalon === "sprint_diagnostico")!;
const paqueteNoDisponible = catalogo.find((p) => !p.disponible)!;

function datos(sobrescribe: Partial<Parameters<typeof prepararOrdenDesdeFormulario>[0]> = {}) {
  return {
    items: JSON.stringify([{ paqueteId: paqueteDisponible.id, cantidad: 1 }]),
    nombre: "Ana Pérez",
    email: "ana@empresa.com",
    empresa: "Empresa SA",
    ...sobrescribe,
  };
}

describe("prepararOrdenDesdeFormulario", () => {
  it("arma la orden cuando el carrito y el contacto son válidos", () => {
    const resultado = prepararOrdenDesdeFormulario(datos(), catalogo);
    expect(resultado.ok).toBe(true);
    if (resultado.ok) {
      expect(resultado.orden.items).toHaveLength(1);
      expect(resultado.orden.contacto.nombre).toBe("Ana Pérez");
    }
  });

  it("falla con un mensaje claro si el carrito viene vacío", () => {
    const resultado = prepararOrdenDesdeFormulario(datos({ items: "[]" }), catalogo);
    expect(resultado).toEqual({ ok: false, mensaje: "No se puede confirmar la solicitud con el carrito vacío" });
  });

  it("falla con un mensaje claro si el email es inválido", () => {
    const resultado = prepararOrdenDesdeFormulario(datos({ email: "no-es-email" }), catalogo);
    expect(resultado.ok).toBe(false);
    if (!resultado.ok) {
      expect(resultado.mensaje).toContain("Datos de contacto inválidos");
    }
  });

  it("falla con un mensaje claro si el carrito trae un paquete no disponible", () => {
    const resultado = prepararOrdenDesdeFormulario(
      datos({ items: JSON.stringify([{ paqueteId: paqueteNoDisponible.id, cantidad: 1 }]) }),
      catalogo,
    );
    expect(resultado).toEqual({
      ok: false,
      mensaje: `El paquete "${paqueteNoDisponible.nombre}" está marcado como no disponible para esta vertical`,
    });
  });

  it("falla con un mensaje claro si el campo items no es JSON válido", () => {
    const resultado = prepararOrdenDesdeFormulario(datos({ items: "{no es json" }), catalogo);
    expect(resultado).toEqual({ ok: false, mensaje: "El carrito no es válido, vuelve a armarlo desde el catálogo" });
  });

  it("falla con un mensaje claro si el carrito trae más de 50 líneas (hallazgo de security-reviewer)", () => {
    const items = Array.from({ length: 51 }, () => ({ paqueteId: paqueteDisponible.id, cantidad: 1 }));
    const resultado = prepararOrdenDesdeFormulario(datos({ items: JSON.stringify(items) }), catalogo);
    expect(resultado).toEqual({ ok: false, mensaje: "El carrito no es válido, vuelve a armarlo desde el catálogo" });
  });

  it("falla con un mensaje claro si una línea trae una cantidad absurda (hallazgo de security-reviewer)", () => {
    const resultado = prepararOrdenDesdeFormulario(
      datos({ items: JSON.stringify([{ paqueteId: paqueteDisponible.id, cantidad: 1000 }]) }),
      catalogo,
    );
    expect(resultado).toEqual({ ok: false, mensaje: "El carrito no es válido, vuelve a armarlo desde el catálogo" });
  });
});
