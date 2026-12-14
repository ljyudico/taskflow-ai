import { describe, expect, it } from "vitest";
import { validarTelemetria, sensoresFaltantes, puedeDiagnosticar } from "@/lib/diagnostico/telemetria";
import { TelemetriaInvalidaError } from "@/lib/diagnostico/errores";

function lectura(sensorId: string, valor = 10): { sensorId: string; valor: number; timestamp: string } {
  return { sensorId, valor, timestamp: "2026-12-13T10:00:00.000Z" };
}

describe("validarTelemetria", () => {
  it("acepta una telemetría con el shape correcto", () => {
    const datos = { lineaId: "linea-1", lecturas: [lectura("temperatura")] };

    expect(validarTelemetria(datos)).toEqual(datos);
  });

  it("rechaza una lectura con valor no finito (NaN) (C4)", () => {
    const datos = { lineaId: "linea-1", lecturas: [lectura("temperatura", NaN)] };

    expect(() => validarTelemetria(datos)).toThrow(TelemetriaInvalidaError);
  });

  it("rechaza una lectura con timestamp que no es ISO (C4)", () => {
    const datos = {
      lineaId: "linea-1",
      lecturas: [{ sensorId: "temperatura", valor: 10, timestamp: "ayer" }],
    };

    expect(() => validarTelemetria(datos)).toThrow(TelemetriaInvalidaError);
  });

  it("rechaza cuando falta lineaId", () => {
    expect(() => validarTelemetria({ lecturas: [lectura("temperatura")] })).toThrow(
      TelemetriaInvalidaError,
    );
  });

  it("rechaza una entrada que no es un objeto", () => {
    expect(() => validarTelemetria(null)).toThrow(TelemetriaInvalidaError);
  });

  it("rechaza una lectura individual a la que le falta el campo valor (Regla 2)", () => {
    const datos = {
      lineaId: "linea-1",
      lecturas: [{ sensorId: "temperatura", timestamp: "2026-12-13T10:00:00.000Z" }],
    };

    expect(() => validarTelemetria(datos)).toThrow(TelemetriaInvalidaError);
  });

  it("rechaza una lectura con valor Infinity o -Infinity, no solo NaN (hueco de mutación: un chequeo basado solo en Number.isNaN pasaría igual)", () => {
    const conInfinito = { lineaId: "linea-1", lecturas: [lectura("temperatura", Infinity)] };
    const conMenosInfinito = { lineaId: "linea-1", lecturas: [lectura("temperatura", -Infinity)] };

    expect(() => validarTelemetria(conInfinito)).toThrow(TelemetriaInvalidaError);
    expect(() => validarTelemetria(conMenosInfinito)).toThrow(TelemetriaInvalidaError);
  });

  it("rechaza toda la telemetría si una sola lectura es corrupta, aunque el resto sea válido (Regla 2)", () => {
    const datos = {
      lineaId: "linea-1",
      lecturas: [lectura("temperatura"), lectura("vibracion", NaN), lectura("presion")],
    };

    expect(() => validarTelemetria(datos)).toThrow(TelemetriaInvalidaError);
  });

  it("rechaza un lineaId de solo espacios, aunque cumpla el largo mínimo (boundary: min(1) no detecta texto vacío)", () => {
    const datos = { lineaId: "   ", lecturas: [lectura("temperatura")] };

    expect(() => validarTelemetria(datos)).toThrow(TelemetriaInvalidaError);
  });

  it("rechaza un sensorId de solo espacios, aunque cumpla el largo mínimo (boundary: min(1) no detecta texto vacío)", () => {
    const datos = { lineaId: "linea-1", lecturas: [lectura("   ")] };

    expect(() => validarTelemetria(datos)).toThrow(TelemetriaInvalidaError);
  });
});

describe("sensoresFaltantes", () => {
  it("devuelve la lista vacía cuando están los tres sensores mínimos (C5)", () => {
    const telemetria = validarTelemetria({
      lineaId: "linea-1",
      lecturas: [lectura("temperatura"), lectura("vibracion"), lectura("presion")],
    });

    expect(sensoresFaltantes(telemetria)).toEqual([]);
  });

  it("devuelve exactamente el sensor faltante (C3)", () => {
    const telemetria = validarTelemetria({
      lineaId: "linea-1",
      lecturas: [lectura("vibracion"), lectura("presion")],
    });

    expect(sensoresFaltantes(telemetria)).toEqual(["temperatura"]);
  });

  it("devuelve todos los sensores mínimos cuando no hay ninguna lectura", () => {
    const telemetria = validarTelemetria({ lineaId: "linea-1", lecturas: [] });

    expect(sensoresFaltantes(telemetria)).toEqual(["temperatura", "vibracion", "presion"]);
  });

  it("un sensor fuera de SENSORES_MINIMOS no cuenta como presente ni evita que falte un sensor mínimo real", () => {
    const telemetria = validarTelemetria({
      lineaId: "linea-1",
      lecturas: [lectura("humedad"), lectura("vibracion"), lectura("presion")],
    });

    expect(sensoresFaltantes(telemetria)).toEqual(["temperatura"]);
  });
});

describe("puedeDiagnosticar", () => {
  it("es true cuando no falta ningún sensor mínimo (C5)", () => {
    const telemetria = validarTelemetria({
      lineaId: "linea-1",
      lecturas: [lectura("temperatura"), lectura("vibracion"), lectura("presion")],
    });

    expect(puedeDiagnosticar(telemetria)).toBe(true);
  });

  it("es false cuando falta al menos un sensor mínimo (C3)", () => {
    const telemetria = validarTelemetria({
      lineaId: "linea-1",
      lecturas: [lectura("temperatura")],
    });

    expect(puedeDiagnosticar(telemetria)).toBe(false);
  });
});
