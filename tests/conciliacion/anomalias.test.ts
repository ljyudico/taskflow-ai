import { describe, expect, it } from "vitest";
import {
  validarLote,
  detectarDescuadres,
  detectarDuplicados,
  detectarFueraDePatron,
  detectarAnomalias,
  filtrarAnomaliasDescartadas,
  TOLERANCIA_DESCUADRE,
  FACTOR_FUERA_DE_PATRON,
  Anomalia,
  PatronDescartado,
} from "@/lib/conciliacion/anomalias";
import { LoteInvalidoError } from "@/lib/conciliacion/errores";

function mov(
  id: string,
  fuente: "banco" | "sat" | "libro_contable",
  referencia: string,
  monto: number,
): { id: string; fuente: "banco" | "sat" | "libro_contable"; referencia: string; monto: number; fecha: string } {
  return { id, fuente, referencia, monto, fecha: "2026-12-13T10:00:00.000Z" };
}

describe("validarLote", () => {
  it("acepta un lote con el shape correcto", () => {
    const datos = [mov("m1", "banco", "REF-1", 100)];

    expect(validarLote(datos)).toEqual(datos);
  });

  it("rechaza un monto no numérico (C6)", () => {
    const datos = [{ id: "m1", fuente: "banco", referencia: "REF-1", monto: "cien", fecha: "2026-12-13T10:00:00.000Z" }];

    expect(() => validarLote(datos)).toThrow(LoteInvalidoError);
  });

  it("rechaza un monto Infinity, -Infinity o NaN, no solo no-numérico (hueco de mutación: un chequeo de typeof pasaría igual)", () => {
    const conInfinito = [mov("m1", "banco", "REF-1", Infinity)];
    const conMenosInfinito = [mov("m1", "banco", "REF-1", -Infinity)];
    const conNaN = [mov("m1", "banco", "REF-1", Number.NaN)];

    expect(() => validarLote(conInfinito)).toThrow(LoteInvalidoError);
    expect(() => validarLote(conMenosInfinito)).toThrow(LoteInvalidoError);
    expect(() => validarLote(conNaN)).toThrow(LoteInvalidoError);
  });

  it("rechaza una fecha que no es ISO (C6)", () => {
    const datos = [{ id: "m1", fuente: "banco", referencia: "REF-1", monto: 100, fecha: "ayer" }];

    expect(() => validarLote(datos)).toThrow(LoteInvalidoError);
  });

  it("rechaza una fuente fuera de las tres soportadas (C6)", () => {
    const datos = [{ id: "m1", fuente: "efectivo", referencia: "REF-1", monto: 100, fecha: "2026-12-13T10:00:00.000Z" }];

    expect(() => validarLote(datos)).toThrow(LoteInvalidoError);
  });

  it("rechaza una entrada que no es un arreglo", () => {
    expect(() => validarLote(null)).toThrow(LoteInvalidoError);
  });
});

describe("detectarDescuadres", () => {
  it("marca como descuadre los movimientos de la misma referencia con montos que difieren más que la tolerancia (C1)", () => {
    const movimientos = [mov("m1", "banco", "REF-1", 100), mov("m2", "sat", "REF-1", 150)];

    const anomalias = detectarDescuadres(movimientos);

    expect(anomalias).toHaveLength(2);
    expect(anomalias.map((a) => a.movimientoId).sort()).toEqual(["m1", "m2"]);
    expect(anomalias[0]).toMatchObject({ referencia: "REF-1", tipo: "descuadre" });
    expect(anomalias[0]?.regla).toContain("50.00");
    expect(anomalias[0]?.regla).toContain(String(TOLERANCIA_DESCUADRE));
  });

  it("no marca descuadre cuando la diferencia está dentro de la tolerancia", () => {
    const movimientos = [mov("m1", "banco", "REF-1", 100), mov("m2", "sat", "REF-1", 100.005)];

    expect(detectarDescuadres(movimientos)).toEqual([]);
  });

  it("no marca descuadre cuando la referencia solo aparece en una fuente", () => {
    const movimientos = [mov("m1", "banco", "REF-1", 100), mov("m2", "banco", "REF-2", 200)];

    expect(detectarDescuadres(movimientos)).toEqual([]);
  });

  it("no marca descuadre cuando los montos distintos son de la misma fuente, no de fuentes distintas (Regla 1)", () => {
    const movimientos = [mov("m1", "banco", "REF-1", 100), mov("m2", "banco", "REF-1", 150)];

    expect(detectarDescuadres(movimientos)).toEqual([]);
  });

  it("no marca descuadre cuando la diferencia es justo la tolerancia (ruido de punto flotante no debe hacerla 'superar')", () => {
    // 100.01 - 100 en punto flotante IEEE-754 da 0.010000000000005115, no 0.01 exacto.
    const movimientos = [mov("m1", "banco", "REF-1", 100), mov("m2", "sat", "REF-1", 100.01)];

    expect(detectarDescuadres(movimientos)).toEqual([]);
  });
});

describe("detectarDuplicados", () => {
  it("marca como duplicado el segundo movimiento en adelante, no el primero (C4)", () => {
    const movimientos = [
      mov("m1", "banco", "REF-1", 100),
      mov("m2", "banco", "REF-1", 100),
      mov("m3", "banco", "REF-1", 100),
    ];

    const anomalias = detectarDuplicados(movimientos);

    expect(anomalias.map((a) => a.movimientoId)).toEqual(["m2", "m3"]);
    expect(anomalias.every((a) => a.tipo === "duplicado")).toBe(true);
    expect(anomalias[0]?.regla).toContain("banco");
  });

  it("no marca duplicado si el monto difiere entre movimientos de la misma referencia y fuente", () => {
    const movimientos = [mov("m1", "banco", "REF-1", 100), mov("m2", "banco", "REF-1", 200)];

    expect(detectarDuplicados(movimientos)).toEqual([]);
  });

  it("no marca duplicado si las fuentes son distintas aunque referencia y monto coincidan", () => {
    const movimientos = [mov("m1", "banco", "REF-1", 100), mov("m2", "sat", "REF-1", 100)];

    expect(detectarDuplicados(movimientos)).toEqual([]);
  });
});

describe("detectarFueraDePatron", () => {
  it("marca como fuera de patrón un monto que supera el factor sobre el promedio (C5)", () => {
    const movimientos = [
      mov("m1", "banco", "REF-1", 100),
      mov("m2", "banco", "REF-2", 100),
      mov("m3", "banco", "REF-3", 1000),
    ];

    const anomalias = detectarFueraDePatron(movimientos);

    expect(anomalias.map((a) => a.movimientoId)).toEqual(["m3"]);
    expect(anomalias[0]).toMatchObject({ tipo: "fuera_de_patron", referencia: "REF-3" });
    expect(anomalias[0]?.regla).toContain(String(FACTOR_FUERA_DE_PATRON));
  });

  it("no marca nada cuando todos los montos son similares", () => {
    const movimientos = [mov("m1", "banco", "REF-1", 100), mov("m2", "banco", "REF-2", 110)];

    expect(detectarFueraDePatron(movimientos)).toEqual([]);
  });

  it("marca un monto negativo atípico usando su valor absoluto (hueco de mutación: sin Math.abs(), un outlier negativo no se detectaría)", () => {
    const movimientos = [
      mov("m1", "banco", "REF-1", 100),
      mov("m2", "banco", "REF-2", 100),
      mov("m3", "banco", "REF-3", -1000),
    ];

    const anomalias = detectarFueraDePatron(movimientos);

    expect(anomalias.map((a) => a.movimientoId)).toEqual(["m3"]);
  });
});

describe("detectarAnomalias", () => {
  it("devuelve un arreglo vacío para un lote sin anomalías (C2)", () => {
    const movimientos = [
      mov("m1", "banco", "REF-1", 100),
      mov("m2", "sat", "REF-1", 100),
      mov("m3", "banco", "REF-2", 110),
    ];

    expect(detectarAnomalias(movimientos)).toEqual([]);
  });

  it("combina las tres detecciones en un solo resultado", () => {
    const movimientos = [
      mov("m1", "banco", "REF-1", 100),
      mov("m2", "sat", "REF-1", 999),
      mov("m3", "banco", "REF-2", 50),
      mov("m4", "banco", "REF-2", 50),
    ];

    const anomalias = detectarAnomalias(movimientos);

    expect(anomalias.map((a) => `${a.movimientoId}:${a.tipo}`).sort()).toEqual([
      "m1:descuadre",
      "m2:descuadre",
      "m2:fuera_de_patron",
      "m4:duplicado",
    ]);
  });
});

describe("filtrarAnomaliasDescartadas", () => {
  it("quita del resultado una anomalía cuyo patrón (tipo, referencia) ya fue descartado (C3)", () => {
    const anomalias = [
      Anomalia.parse({ movimientoId: "m2", referencia: "REF-1", tipo: "duplicado", regla: "misma referencia y monto" }),
      Anomalia.parse({ movimientoId: "m3", referencia: "REF-2", tipo: "fuera_de_patron", regla: "monto atípico" }),
    ];
    const descartados = [PatronDescartado.parse({ tipo: "duplicado", referencia: "REF-1" })];

    const resultado = filtrarAnomaliasDescartadas(anomalias, descartados);

    expect(resultado).toEqual([
      { movimientoId: "m3", referencia: "REF-2", tipo: "fuera_de_patron", regla: "monto atípico" },
    ]);
  });

  it("no filtra una anomalía del mismo tipo pero distinta referencia", () => {
    const anomalias = [
      Anomalia.parse({ movimientoId: "m2", referencia: "REF-9", tipo: "duplicado", regla: "misma referencia y monto" }),
    ];
    const descartados = [PatronDescartado.parse({ tipo: "duplicado", referencia: "REF-1" })];

    expect(filtrarAnomaliasDescartadas(anomalias, descartados)).toEqual(anomalias);
  });

  it("no filtra una anomalía con la misma referencia pero distinto tipo (hueco de mutación: una clave que solo usara `referencia` pasaría igual el test anterior)", () => {
    const anomalias = [
      Anomalia.parse({ movimientoId: "m2", referencia: "REF-1", tipo: "fuera_de_patron", regla: "monto atípico" }),
    ];
    const descartados = [PatronDescartado.parse({ tipo: "duplicado", referencia: "REF-1" })];

    expect(filtrarAnomaliasDescartadas(anomalias, descartados)).toEqual(anomalias);
  });

  it("devuelve la lista sin cambios cuando no hay patrones descartados", () => {
    const anomalias = [
      Anomalia.parse({ movimientoId: "m2", referencia: "REF-1", tipo: "duplicado", regla: "misma referencia y monto" }),
    ];

    expect(filtrarAnomaliasDescartadas(anomalias, [])).toEqual(anomalias);
  });
});
