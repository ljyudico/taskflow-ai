import { describe, expect, it, vi } from "vitest";
import { recomendarEscalon, SituacionCliente } from "@/lib/asistente/recomendacion";

describe("recomendarEscalon", () => {
  it("primera interacción recomienda Sprint de diagnóstico (C1, Regla 1)", () => {
    expect(recomendarEscalon("primera_interaccion")).toBe("sprint_diagnostico");
  });

  it("cliente recurrente con piloto validado recomienda Implementación (C1, Regla 1)", () => {
    expect(recomendarEscalon("cliente_recurrente_piloto_validado")).toBe("implementacion");
  });

  it("cliente con licencia vencida o próxima a vencer recomienda Licencia (C1, Regla 1)", () => {
    expect(recomendarEscalon("licencia_vencida_o_por_vencer")).toBe("licencia");
  });

  it("sin situación conocida, recomienda Sprint de diagnóstico por falla segura (C4)", () => {
    expect(recomendarEscalon()).toBe("sprint_diagnostico");
  });

  it("llamado explícitamente con undefined se comporta igual que sin argumento (C4)", () => {
    expect(recomendarEscalon(undefined)).toBe("sprint_diagnostico");
  });

  it("falla segura ante un valor fuera del enum en runtime (dato de un agente/LLM, no validado por TS), en vez de devolver undefined", () => {
    // `situacion` viene de la salida de un agente en producción: TS no protege eso en runtime.
    expect(recomendarEscalon("cliente_nuevo_sin_historial" as SituacionCliente)).toBe(
      "sprint_diagnostico",
    );
  });

  it("deja rastro (console.warn) cuando cae al fallback por un valor fuera de enum, para poder detectar un agente degradado", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    recomendarEscalon("cliente_nuevo_sin_historial" as SituacionCliente);

    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy.mock.calls[0]?.[0]).toContain("cliente_nuevo_sin_historial");
    warnSpy.mockRestore();
  });

  it("no deja rastro cuando se llama sin argumento (el fallback a primera_interaccion es el comportamiento por defecto, no una anomalía)", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    recomendarEscalon();

    expect(warnSpy).not.toHaveBeenCalled();
    warnSpy.mockRestore();
  });
});

describe("SituacionCliente", () => {
  it("rechaza un valor fuera del enum, protegiendo a quien construya la situación desde el modelo", () => {
    const resultado = SituacionCliente.safeParse("cliente_nuevo_sin_historial");

    expect(resultado.success).toBe(false);
  });

  it("acepta cada valor válido del enum", () => {
    for (const valor of [
      "primera_interaccion",
      "cliente_recurrente_piloto_validado",
      "licencia_vencida_o_por_vencer",
    ]) {
      expect(SituacionCliente.safeParse(valor).success).toBe(true);
    }
  });
});
