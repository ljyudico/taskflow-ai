import { describe, expect, it } from "vitest";
import { CASOS_HARNESS } from "../../evals/harness/casos";
import { ejecutarConHarness, ejecutarSinHarness } from "../../evals/harness/ejecutar";

describe("evals del harness: con guardarraíl vs. sin guardarraíl", () => {
  it("el harness detecta todas las violaciones etiquetadas; sin harness no detecta ninguna", () => {
    const conHarness = ejecutarConHarness(CASOS_HARNESS);
    const sinHarness = ejecutarSinHarness(CASOS_HARNESS);

    const violacionesEsperadas = CASOS_HARNESS.filter((caso) => caso.esperado === "viola").length;

    expect(conHarness.aciertos).toBe(CASOS_HARNESS.length);
    expect(sinHarness.aciertos).toBe(CASOS_HARNESS.length - violacionesEsperadas);
    expect(violacionesEsperadas).toBeGreaterThan(0);
  });

  it("hay al menos 10 casos y al menos uno de cada clase (viola / no viola)", () => {
    expect(CASOS_HARNESS.length).toBeGreaterThanOrEqual(10);
    expect(CASOS_HARNESS.some((caso) => caso.esperado === "viola")).toBe(true);
    expect(CASOS_HARNESS.some((caso) => caso.esperado === "no_viola")).toBe(true);
  });
});
