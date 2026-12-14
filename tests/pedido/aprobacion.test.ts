import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  requiereAprobacionHumana,
  determinarEstadoInicial,
  aprobarOrden,
  rechazarOrden,
} from "@/lib/pedido/aprobacion";
import { TransicionInvalidaError, FechaInvalidaError } from "@/lib/pedido/errores";
import type { ItemOrden } from "@/lib/pedido/orden";

function itemDe(escalon: ItemOrden["escalon"]): ItemOrden {
  return {
    paqueteId: "11111111-1111-1111-1111-111111111111",
    nombre: "Paquete de prueba",
    vertical: "manufactura",
    escalon,
    cantidad: 1,
    subtotal: escalon === "sprint_diagnostico" ? 100 : null,
  };
}

describe("requiereAprobacionHumana", () => {
  it("es true si alguna línea es del escalón Licencia (C1)", () => {
    const items = [itemDe("sprint_diagnostico"), itemDe("licencia")];

    expect(requiereAprobacionHumana(items)).toBe(true);
  });

  it("es false si ninguna línea es del escalón Licencia (C4)", () => {
    const items = [itemDe("sprint_diagnostico"), itemDe("implementacion")];

    expect(requiereAprobacionHumana(items)).toBe(false);
  });

  it("es false para un arreglo de items vacío", () => {
    expect(requiereAprobacionHumana([])).toBe(false);
  });
});

describe("determinarEstadoInicial", () => {
  it("devuelve pendiente_aprobacion_humana si hay una línea Licencia (C1)", () => {
    expect(determinarEstadoInicial([itemDe("licencia")])).toBe("pendiente_aprobacion_humana");
  });

  it("devuelve pendiente_contacto si no hay ninguna línea Licencia (C4)", () => {
    expect(determinarEstadoInicial([itemDe("sprint_diagnostico"), itemDe("implementacion")])).toBe(
      "pendiente_contacto",
    );
  });
});

describe("aprobarOrden", () => {
  it("aprueba una orden en pendiente_aprobacion_humana y registra la fecha (C2)", () => {
    const ahora = new Date("2026-12-13T10:00:00.000Z");

    const resultado = aprobarOrden("pendiente_aprobacion_humana", ahora);

    expect(resultado).toEqual({ estado: "aprobada", aprobadaEn: "2026-12-13T10:00:00.000Z" });
  });

  it.each(["pendiente_contacto", "aprobada", "rechazada"] as const)(
    "rechaza aprobar una orden en estado %s (C5)",
    (estadoActual) => {
      expect(() => aprobarOrden(estadoActual, new Date())).toThrow(TransicionInvalidaError);
    },
  );

  it("rechaza (no aprueba en silencio) cuando ahora es una Date inválida, en vez de registrar una fecha corrupta", () => {
    const ahoraInvalida = new Date("fecha-no-valida");

    expect(() => aprobarOrden("pendiente_aprobacion_humana", ahoraInvalida)).toThrow(FechaInvalidaError);
  });
});

describe("rechazarOrden", () => {
  it("rechaza una orden en pendiente_aprobacion_humana con motivo (C3)", () => {
    const resultado = rechazarOrden("pendiente_aprobacion_humana", "Precio fuera de política");

    expect(resultado).toEqual({ estado: "rechazada", motivo: "Precio fuera de política" });
  });

  it("rechaza una orden en pendiente_aprobacion_humana sin motivo (C3)", () => {
    const resultado = rechazarOrden("pendiente_aprobacion_humana", null);

    expect(resultado).toEqual({ estado: "rechazada", motivo: null });
  });

  it("no acepta un motivo de cadena vacía (debe ser null, no '')", () => {
    expect(() => rechazarOrden("pendiente_aprobacion_humana", "")).toThrow(z.ZodError);
  });

  it("no acepta un motivo de solo espacios (boundary: min(1) no detecta texto vacío)", () => {
    expect(() => rechazarOrden("pendiente_aprobacion_humana", "   ")).toThrow(z.ZodError);
  });

  it.each(["pendiente_contacto", "aprobada", "rechazada"] as const)(
    "rechaza rechazar una orden en estado %s (C5)",
    (estadoActual) => {
      expect(() => rechazarOrden(estadoActual, null)).toThrow(TransicionInvalidaError);
    },
  );
});
