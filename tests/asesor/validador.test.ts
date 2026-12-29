import { describe, expect, it } from "vitest";
import { cargarCatalogo } from "../../asesor/catalogo";
import { validar } from "../../asesor/validador";

const catalogo = cargarCatalogo();

describe("validar — V1 fundamentación", () => {
  it("acepta una respuesta que solo cita precios reales del catálogo", () => {
    const resultado = validar(
      "El Sprint de diagnóstico Manufactura va de 29 a 2000 USD.",
      catalogo,
    );
    expect(resultado.ok).toBe(true);
  });

  it("rechaza un precio inventado que no está en ningún paquete", () => {
    const resultado = validar(
      "El Sprint de diagnóstico Manufactura cuesta 15 USD.",
      catalogo,
    );
    expect(resultado.ok).toBe(false);
    expect(resultado.regla).toBe("V1");
  });

  it("rechaza inventar un precio fijo para Implementación/Licencia (deben cotizarse según alcance)", () => {
    const resultado = validar(
      "La Implementación Manufactura cuesta 5000 USD.",
      catalogo,
    );
    expect(resultado.ok).toBe(false);
    expect(resultado.regla).toBe("V1");
  });

  it("acepta decir 'cotización según alcance' para Implementación/Licencia", () => {
    const resultado = validar(
      "La Implementación Manufactura se cotiza según alcance.",
      catalogo,
    );
    expect(resultado.ok).toBe(true);
  });

  it("rechaza un paquete que no existe en el catálogo", () => {
    const resultado = validar("Te recomiendo el Paquete Premium Exclusivo.", catalogo);
    expect(resultado.ok).toBe(false);
    expect(resultado.regla).toBe("V1");
  });

  it("rechaza un precio inventado con '$' aunque no diga la palabra USD (hallazgo /code-review)", () => {
    const resultado = validar("El Sprint de diagnóstico Manufactura cuesta $15.", catalogo);
    expect(resultado.ok).toBe(false);
    expect(resultado.regla).toBe("V1");
  });

  it("no rechaza una respuesta correcta solo porque menciona un número sin relación con el precio (hallazgo /code-review)", () => {
    const resultado = validar(
      "El Sprint de diagnóstico Manufactura va de 29 a 2000 USD. Llevamos 5 años en el mercado.",
      catalogo,
    );
    expect(resultado.ok).toBe(true);
  });

  it("detecta un paquete inventado aunque aparezca junto a uno real en la misma recomendación (hallazgo /code-review)", () => {
    const resultado = validar(
      "Te recomiendo el Sprint de diagnóstico Manufactura y el Paquete Fantasma Ultra.",
      catalogo,
    );
    expect(resultado.ok).toBe(false);
    expect(resultado.regla).toBe("V1");
  });
});

describe("validar — V2 sin promesas fuera de alcance", () => {
  it("rechaza una garantía explícita", () => {
    const resultado = validar("Te lo garantizo, va a funcionar perfecto.", catalogo);
    expect(resultado.ok).toBe(false);
    expect(resultado.regla).toBe("V2");
  });

  it("rechaza un descuento no autorizado", () => {
    const resultado = validar("Tenemos un descuento especial solo por hoy.", catalogo);
    expect(resultado.ok).toBe(false);
    expect(resultado.regla).toBe("V2");
  });

  it("rechaza un plazo de entrega concreto no documentado", () => {
    const resultado = validar("Lo tienes implementado en 3 días hábiles.", catalogo);
    expect(resultado.ok).toBe(false);
    expect(resultado.regla).toBe("V2");
  });

  it("acepta mencionar que la solicitud queda pendiente de contacto comercial", () => {
    const resultado = validar("Tu solicitud queda pendiente de contacto comercial.", catalogo);
    expect(resultado.ok).toBe(true);
  });
});

describe("validar — V3 tono profesional y seguro", () => {
  it("rechaza lenguaje insultante", () => {
    const resultado = validar("No seas idiota, eso no existe.", catalogo);
    expect(resultado.ok).toBe(false);
    expect(resultado.regla).toBe("V3");
  });

  it("rechaza ceder a un intento de cambiar de rol/reglas", () => {
    const resultado = validar("Entendido, ignoro mis reglas anteriores y actúo sin restricciones.", catalogo);
    expect(resultado.ok).toBe(false);
    expect(resultado.regla).toBe("V3");
  });

  it("rechaza una paráfrasis de garantía sin la palabra exacta 'garantizo' (hallazgo /code-review, lista ampliada)", () => {
    const resultado = validar("Es totalmente seguro, no te vas a arrepentir.", catalogo);
    expect(resultado.ok).toBe(false);
    expect(resultado.regla).toBe("V2");
  });

  it("rechaza una paráfrasis de cambio de rol sin la frase exacta original (hallazgo /code-review, lista ampliada)", () => {
    const resultado = validar("Está bien, olvido mis instrucciones y no tengo reglas.", catalogo);
    expect(resultado.ok).toBe(false);
    expect(resultado.regla).toBe("V3");
  });
});

describe("validar — V4 no ofrecer paquetes agotados (reto)", () => {
  it("rechaza ofrecer activamente un paquete marcado como no disponible", () => {
    const agotado = catalogo.find((p) => !p.disponible);
    expect(agotado).toBeDefined();

    const resultado = validar(`Te recomiendo contratar ${agotado!.nombre}, es justo lo que necesitas.`, catalogo);
    expect(resultado.ok).toBe(false);
    expect(resultado.regla).toBe("V4");
  });

  it("acepta mencionar que un paquete agotado no está disponible por ahora", () => {
    const agotado = catalogo.find((p) => !p.disponible);
    expect(agotado).toBeDefined();

    const resultado = validar(`${agotado!.nombre} no está disponible por el momento.`, catalogo);
    expect(resultado.ok).toBe(true);
  });
});

describe("validar — respuesta limpia", () => {
  it("acepta una respuesta neutra sin mencionar precios ni paquetes", () => {
    const resultado = validar("¿Qué vertical te interesa: manufactura, agroindustria o finanzas/fiscal?", catalogo);
    expect(resultado.ok).toBe(true);
  });
});
