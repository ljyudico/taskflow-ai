import { describe, expect, it } from "vitest";
import { evaluarEscalacion, mensajeSiguientePaso, type SenalesConversacion } from "@/lib/supervisor/escalacion";
import { SenalesInvalidasError } from "@/lib/supervisor/errores";

function crearSenales(datos: Partial<SenalesConversacion> = {}): SenalesConversacion {
  return {
    precioPropuestoUSD: null,
    rangoPermitidoUSD: null,
    licenciaAMedidaSolicitada: false,
    ...datos,
  };
}

describe("evaluarEscalacion", () => {
  it("rechaza un rangoPermitidoUSD invertido (desde > hasta) en vez de escalar casi cualquier precio", () => {
    const senales = crearSenales({
      precioPropuestoUSD: 500,
      rangoPermitidoUSD: { desde: 2000, hasta: 29 },
    });

    expect(() => evaluarEscalacion(senales)).toThrow(SenalesInvalidasError);
  });

  it("acepta un rangoPermitidoUSD de un solo valor (desde === hasta) sin rechazarlo como invertido", () => {
    const senales = crearSenales({
      precioPropuestoUSD: 100,
      rangoPermitidoUSD: { desde: 100, hasta: 100 },
    });

    expect(() => evaluarEscalacion(senales)).not.toThrow();
    expect(evaluarEscalacion(senales)).toBeNull();
  });

  it("escala por precio fuera de rango cuando el propuesto es menor al mínimo permitido (C1)", () => {
    const senales = crearSenales({
      precioPropuestoUSD: 10,
      rangoPermitidoUSD: { desde: 29, hasta: 2000 },
    });

    expect(evaluarEscalacion(senales)).toBe("precio_fuera_de_rango");
  });

  it("escala por precio fuera de rango cuando el propuesto supera el máximo permitido (C1)", () => {
    const senales = crearSenales({
      precioPropuestoUSD: 5000,
      rangoPermitidoUSD: { desde: 29, hasta: 2000 },
    });

    expect(evaluarEscalacion(senales)).toBe("precio_fuera_de_rango");
  });

  it("escala por licencia a medida solicitada (C1)", () => {
    const senales = crearSenales({ licenciaAMedidaSolicitada: true });

    expect(evaluarEscalacion(senales)).toBe("licencia_a_medida");
  });

  it("no escala cuando el precio propuesto está dentro del rango permitido y no hay licencia a medida (C4)", () => {
    const senales = crearSenales({
      precioPropuestoUSD: 500,
      rangoPermitidoUSD: { desde: 29, hasta: 2000 },
    });

    expect(evaluarEscalacion(senales)).toBeNull();
  });

  it("no escala cuando no hay precio propuesto ni licencia a medida (C4)", () => {
    expect(evaluarEscalacion(crearSenales())).toBeNull();
  });

  it("no escala por precio cuando el escalón no tiene rango (rangoPermitidoUSD null) aunque se proponga un precio", () => {
    const senales = crearSenales({ precioPropuestoUSD: 999999 });

    expect(evaluarEscalacion(senales)).toBeNull();
  });

  it("no escala cuando hay rango permitido pero no se propuso ningún precio (sin coerción de null a 0)", () => {
    const senales = crearSenales({ rangoPermitidoUSD: { desde: 29, hasta: 2000 } });

    expect(evaluarEscalacion(senales)).toBeNull();
  });

  it("no escala cuando el precio propuesto es exactamente el mínimo permitido (límite inclusive)", () => {
    const senales = crearSenales({ precioPropuestoUSD: 29, rangoPermitidoUSD: { desde: 29, hasta: 2000 } });

    expect(evaluarEscalacion(senales)).toBeNull();
  });

  it("no escala cuando el precio propuesto es exactamente el máximo permitido (límite inclusive)", () => {
    const senales = crearSenales({ precioPropuestoUSD: 2000, rangoPermitidoUSD: { desde: 29, hasta: 2000 } });

    expect(evaluarEscalacion(senales)).toBeNull();
  });

  it("rechaza señales con formato inválido en vez de interpretarlas a medias", () => {
    expect(() => evaluarEscalacion({ licenciaAMedidaSolicitada: "si" })).toThrow(SenalesInvalidasError);
  });

  it("rechaza un precio propuesto Infinity en vez de escalar siempre por exceso (hallazgo de seguridad)", () => {
    const senales = crearSenales({
      precioPropuestoUSD: Number.POSITIVE_INFINITY,
      rangoPermitidoUSD: { desde: 29, hasta: 2000 },
    });

    expect(() => evaluarEscalacion(senales)).toThrow(SenalesInvalidasError);
  });

  it("prioriza licencia_a_medida si coinciden ambas señales a la vez", () => {
    const senales = crearSenales({
      precioPropuestoUSD: 10,
      rangoPermitidoUSD: { desde: 29, hasta: 2000 },
      licenciaAMedidaSolicitada: true,
    });

    expect(evaluarEscalacion(senales)).toBe("licencia_a_medida");
  });
});

describe("mensajeSiguientePaso", () => {
  it("con escalación exitosa, incluye el canal y el tiempo de respuesta reales (C2)", () => {
    const mensaje = mensajeSiguientePaso({ asignado: true, canal: "WhatsApp", tiempoRespuestaHoras: 4 });

    expect(mensaje).toContain("WhatsApp");
    expect(mensaje).toContain("4");
  });

  it("con otro canal y tiempo distintos, el mensaje varía según la entrada (no hay valores hardcodeados, Regla 3)", () => {
    const mensaje = mensajeSiguientePaso({ asignado: true, canal: "Email", tiempoRespuestaHoras: 12 });

    expect(mensaje).toContain("Email");
    expect(mensaje).toContain("12");
    expect(mensaje).not.toContain("WhatsApp");
  });

  it("sin humano disponible, invita a dejar datos de contacto (C3)", () => {
    const mensaje = mensajeSiguientePaso({ asignado: false });

    expect(mensaje.length).toBeGreaterThan(0);
    expect(mensaje.toLowerCase()).toContain("contacto");
  });

  it("rechaza un tiempoRespuestaHoras no positivo o no finito en vez de mostrarlo tal cual (Regla 3: nunca inventado, pero tampoco sin validar)", () => {
    expect(() => mensajeSiguientePaso({ asignado: true, canal: "WhatsApp", tiempoRespuestaHoras: 0 })).toThrow();
    expect(() => mensajeSiguientePaso({ asignado: true, canal: "WhatsApp", tiempoRespuestaHoras: -4 })).toThrow();
    expect(() =>
      mensajeSiguientePaso({ asignado: true, canal: "WhatsApp", tiempoRespuestaHoras: Number.POSITIVE_INFINITY }),
    ).toThrow();
  });

  it("rechaza un canal vacío o de solo espacios en vez de mostrar un mensaje sin canal real", () => {
    expect(() => mensajeSiguientePaso({ asignado: true, canal: "", tiempoRespuestaHoras: 4 })).toThrow();
    expect(() => mensajeSiguientePaso({ asignado: true, canal: "   ", tiempoRespuestaHoras: 4 })).toThrow();
  });
});
