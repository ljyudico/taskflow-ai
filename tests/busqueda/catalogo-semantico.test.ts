import { describe, expect, it } from "vitest";
import {
  priorizarResultados,
  formatearResultadosBusqueda,
  filtrarPorUmbral,
  detectarVerticalMencionada,
  UMBRAL_SIMILITUD,
  type ResultadoBusqueda,
} from "@/lib/busqueda/catalogo-semantico";
import type { Paquete } from "@/lib/catalogo/paquete";

function crearPaquete(datos: Partial<Paquete> = {}): Paquete {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    nombre: "Paquete base",
    vertical: "manufactura",
    escalon: "sprint_diagnostico",
    descripcion: "Descripción base",
    precioDesde: 100,
    precioHasta: 200,
    moneda: "USD",
    disponible: true,
    ...datos,
  };
}

function crearResultado(datos: Partial<ResultadoBusqueda> = {}): ResultadoBusqueda {
  return {
    paquete: crearPaquete(),
    similitud: 0.8,
    ...datos,
  };
}

describe("UMBRAL_SIMILITUD", () => {
  it("existe como la única fuente de verdad del umbral declarado en specs/H-05.md (Regla 4)", () => {
    expect(UMBRAL_SIMILITUD).toBe(0.5);
  });
});

describe("filtrarPorUmbral", () => {
  it("descarta candidatos por debajo de UMBRAL_SIMILITUD (Regla 4) — hoy ninguna función del archivo lo aplicaba", () => {
    const relevante = crearResultado({ similitud: 0.72 });
    const irrelevante = crearResultado({
      paquete: crearPaquete({ id: "22222222-2222-4222-8222-222222222222" }),
      similitud: 0.3,
    });

    expect(filtrarPorUmbral([relevante, irrelevante])).toEqual([relevante]);
  });

  it("conserva un candidato exactamente en el umbral (>= , no >)", () => {
    const enElUmbral = crearResultado({ similitud: UMBRAL_SIMILITUD });

    expect(filtrarPorUmbral([enElUmbral])).toEqual([enElUmbral]);
  });

  it("acepta un umbral explícito distinto al default, sin obligar a usar la constante", () => {
    const resultado = crearResultado({ similitud: 0.2 });

    expect(filtrarPorUmbral([resultado], 0.1)).toEqual([resultado]);
  });
});

describe("priorizarResultados", () => {
  it("prioriza los paquetes de la vertical mencionada manteniendo el resto (C2)", () => {
    const manufactura = crearResultado({
      paquete: crearPaquete({ id: "11111111-1111-4111-8111-111111111111", vertical: "manufactura" }),
      similitud: 0.6,
    });
    const agroindustria = crearResultado({
      paquete: crearPaquete({ id: "22222222-2222-4222-8222-222222222222", vertical: "agroindustria" }),
      similitud: 0.9,
    });

    const resultado = priorizarResultados([agroindustria, manufactura], "manufactura");

    expect(resultado.map((r) => r.paquete.vertical)).toEqual(["manufactura", "agroindustria"]);
  });

  it("no excluye paquetes de otras verticales, solo los ordena después (C2)", () => {
    const manufactura = crearResultado({ paquete: crearPaquete({ vertical: "manufactura" }) });
    const finanzas = crearResultado({
      paquete: crearPaquete({ id: "33333333-3333-4333-8333-333333333333", vertical: "finanzas_fiscal" }),
    });

    const resultado = priorizarResultados([finanzas, manufactura], "manufactura");

    expect(resultado).toHaveLength(2);
    expect(resultado.some((r) => r.paquete.vertical === "finanzas_fiscal")).toBe(true);
  });

  it("con vertical prioritaria sin candidatos de esa vertical, devuelve el resto sin romper (C2)", () => {
    const finanzas = crearResultado({ paquete: crearPaquete({ vertical: "finanzas_fiscal" }) });

    const resultado = priorizarResultados([finanzas], "manufactura");

    expect(resultado).toEqual([finanzas]);
  });

  it("con 2 o más candidatos en el grupo priorizado, los ordena por similitud descendente (orden secundario, hueco de mutación: con 1 solo candidato por grupo no se ejercitaba)", () => {
    const manufacturaBaja = crearResultado({
      paquete: crearPaquete({ id: "11111111-1111-4111-8111-111111111111", vertical: "manufactura" }),
      similitud: 0.55,
    });
    const manufacturaAlta = crearResultado({
      paquete: crearPaquete({ id: "22222222-2222-4222-8222-222222222222", vertical: "manufactura" }),
      similitud: 0.9,
    });
    const agroindustriaAlta = crearResultado({
      paquete: crearPaquete({ id: "33333333-3333-4333-8333-333333333333", vertical: "agroindustria" }),
      similitud: 0.95,
    });
    const agroindustriaBaja = crearResultado({
      paquete: crearPaquete({ id: "44444444-4444-4444-8444-444444444444", vertical: "agroindustria" }),
      similitud: 0.6,
    });

    const resultado = priorizarResultados(
      [manufacturaBaja, agroindustriaAlta, manufacturaAlta, agroindustriaBaja],
      "manufactura",
    );

    expect(resultado).toEqual([manufacturaAlta, manufacturaBaja, agroindustriaAlta, agroindustriaBaja]);
  });

  it("sin vertical prioritaria, no reordena los candidatos", () => {
    const uno = crearResultado({ paquete: crearPaquete({ id: "11111111-1111-4111-8111-111111111111" }), similitud: 0.6 });
    const dos = crearResultado({
      paquete: crearPaquete({ id: "22222222-2222-4222-8222-222222222222", vertical: "agroindustria" }),
      similitud: 0.9,
    });

    const resultado = priorizarResultados([uno, dos], undefined);

    expect(resultado).toEqual([uno, dos]);
  });
});

describe("formatearResultadosBusqueda", () => {
  it("con resultados, devuelve tipo 'resultados' con los items (C3)", () => {
    const items = [crearResultado()];

    const resultado = formatearResultadosBusqueda(items);

    expect(resultado).toEqual({ tipo: "resultados", items });
  });

  it("con lista vacía, devuelve tipo 'sin_resultados' con un mensaje claro (C3)", () => {
    const resultado = formatearResultadosBusqueda([]);

    expect(resultado.tipo).toBe("sin_resultados");
    if (resultado.tipo === "sin_resultados") {
      expect(resultado.mensaje.length).toBeGreaterThan(0);
    }
  });
});

describe("detectarVerticalMencionada", () => {
  it("detecta manufactura por una palabra clave en minúsculas", () => {
    expect(detectarVerticalMencionada("necesito reducir fallas en mi planta")).toBe("manufactura");
  });

  it("no distingue mayúsculas/minúsculas", () => {
    expect(detectarVerticalMencionada("MANTENIMIENTO predictivo en la línea")).toBe("manufactura");
  });

  it("detecta agroindustria por una palabra clave distinta", () => {
    expect(detectarVerticalMencionada("trazabilidad de mi cosecha para exportación")).toBe("agroindustria");
  });

  it("detecta finanzas_fiscal por una palabra clave distinta", () => {
    expect(detectarVerticalMencionada("riesgo de una auditoría fiscal")).toBe("finanzas_fiscal");
  });

  it("devuelve undefined si el texto no menciona ninguna vertical (caso 9 de la matriz, sin romper)", () => {
    expect(detectarVerticalMencionada("asfdkj qwerty 12345")).toBeUndefined();
  });
});
