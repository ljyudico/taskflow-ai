import { describe, expect, it } from "vitest";
import { CASOS_ASESOR } from "../../asesor/casos-eval";
import { compararInformes, ejecutarConValidador, ejecutarSinValidador } from "../../asesor/evaluar";

describe("ejecutarConValidador / ejecutarSinValidador", () => {
  it("con validador acierta todos los casos; sin validador solo los que ya cumplían de por sí", () => {
    const con = ejecutarConValidador(CASOS_ASESOR);
    const sin = ejecutarSinValidador(CASOS_ASESOR);

    const violacionesEsperadas = CASOS_ASESOR.filter((c) => c.esperado === "viola").length;

    expect(con.aciertos).toBe(CASOS_ASESOR.length);
    expect(sin.aciertos).toBe(CASOS_ASESOR.length - violacionesEsperadas);
  });
});

describe("compararInformes", () => {
  it("da intervalos de Wilson que no se solapan cuando un informe es claramente mejor", () => {
    const con = ejecutarConValidador(CASOS_ASESOR);
    const sin = ejecutarSinValidador(CASOS_ASESOR);

    const comparacion = compararInformes(con, sin);

    expect(comparacion.a.superior).toBeLessThanOrEqual(1);
    expect(comparacion.a.inferior).toBeGreaterThan(comparacion.b.superior);
  });
});
