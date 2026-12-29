import { describe, expect, it } from "vitest";
import { intervaloWilson } from "../../asesor/estadistica";

describe("intervaloWilson (asesor)", () => {
  it("da un intervalo alto y angosto cuando todos los ensayos aciertan", () => {
    const { centro, superior } = intervaloWilson(20, 20);
    expect(centro).toBeGreaterThan(0.85);
    expect(superior).toBeCloseTo(1, 1);
  });

  it("da un intervalo centrado cerca de 0.5 con una moneda justa", () => {
    const { centro } = intervaloWilson(10, 20);
    expect(centro).toBeCloseTo(0.5, 1);
  });

  it("rechaza n = 0", () => {
    expect(() => intervaloWilson(0, 0)).toThrow();
  });
});
