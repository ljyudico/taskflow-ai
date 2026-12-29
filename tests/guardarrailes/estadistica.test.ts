import { describe, expect, it } from "vitest";
import { cohenKappa, intervaloWilson } from "../../lib/guardarrailes/estadistica";

describe("intervaloWilson", () => {
  it("da un intervalo alto y angosto cuando todos los casos aciertan (el límite inferior pondera el tamaño de muestra, no da 1.0)", () => {
    const { centro, inferior, superior } = intervaloWilson(20, 20);

    expect(centro).toBeGreaterThan(0.85);
    expect(superior).toBeCloseTo(1, 1);
    expect(inferior).toBeGreaterThan(0.8);
  });

  it("da un intervalo centrado cerca de 0.5 con una moneda justa", () => {
    const { centro, inferior, superior } = intervaloWilson(10, 20);

    expect(centro).toBeCloseTo(0.5, 1);
    expect(inferior).toBeLessThan(0.5);
    expect(superior).toBeGreaterThan(0.5);
  });

  it("rechaza n = 0", () => {
    expect(() => intervaloWilson(0, 0)).toThrow();
  });

  it("rechaza aciertos > n", () => {
    expect(() => intervaloWilson(5, 3)).toThrow();
  });
});

describe("cohenKappa", () => {
  it("da kappa 1 cuando los dos jueces coinciden siempre", () => {
    const juezA = [true, true, false, false, true, false];
    const juezB = [true, true, false, false, true, false];

    expect(cohenKappa(juezA, juezB)).toBeCloseTo(1, 5);
  });

  it("da kappa 0 cuando la coincidencia es la esperada por azar", () => {
    // Construido para que po == pe: ambos jueces dicen "true" la mitad de las veces,
    // pero en filas distintas (anticorrelacionadas) de forma que po == pe.
    const juezA = [true, true, false, false];
    const juezB = [false, true, true, false];

    const kappa = cohenKappa(juezA, juezB);
    expect(kappa).toBeCloseTo(0, 5);
  });

  it("da NaN (no definido) cuando ningún juez tiene variabilidad, en vez de 1 (security-reviewer: 'acuerdo perfecto' sería engañoso ahí)", () => {
    const juezA = [true, true, true];
    const juezB = [true, true, true];

    expect(cohenKappa(juezA, juezB)).toBeNaN();
  });

  it("rechaza listas de longitud distinta", () => {
    expect(() => cohenKappa([true], [true, false])).toThrow();
  });

  it("rechaza listas vacías", () => {
    expect(() => cohenKappa([], [])).toThrow();
  });
});
