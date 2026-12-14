import { describe, expect, it } from "vitest";
import {
  validarShapeExpediente,
  documentosFaltantes,
  certificadoVencidoOFaltante,
  evaluarExpediente,
} from "@/lib/exportacion/expediente";
import { ExpedienteInvalidoError } from "@/lib/exportacion/errores";

const AHORA = new Date("2026-12-13T00:00:00.000Z");

function expedienteTmec(overrides: Partial<Record<string, unknown>> = {}) {
  return validarShapeExpediente({
    loteId: "lote-1",
    destino: "tmec",
    certificadoFitosanitario: { numero: "CF-1", fechaVencimiento: "2027-01-01T00:00:00.000Z" },
    documentos: ["certificado_origen", "factura_comercial"],
    ...overrides,
  });
}

describe("validarShapeExpediente", () => {
  it("acepta un expediente con el shape correcto", () => {
    expect(() => expedienteTmec()).not.toThrow();
  });

  it("rechaza un destino fuera de los tres soportados (C5)", () => {
    expect(() => expedienteTmec({ destino: "ue" })).toThrow(ExpedienteInvalidoError);
  });

  it("rechaza una fechaVencimiento que no es ISO (C5)", () => {
    expect(() =>
      expedienteTmec({ certificadoFitosanitario: { numero: "CF-1", fechaVencimiento: "ayer" } }),
    ).toThrow(ExpedienteInvalidoError);
  });

  it("rechaza una entrada que no es un objeto", () => {
    expect(() => validarShapeExpediente(null)).toThrow(ExpedienteInvalidoError);
  });

  it("rechaza un loteId de solo espacios, aunque cumpla el largo mínimo (boundary: min(1) no detecta texto vacío)", () => {
    expect(() => expedienteTmec({ loteId: "   " })).toThrow(ExpedienteInvalidoError);
  });

  it("rechaza un número de certificado de solo espacios, aunque cumpla el largo mínimo (boundary: min(1) no detecta texto vacío)", () => {
    expect(() =>
      expedienteTmec({ certificadoFitosanitario: { numero: "   ", fechaVencimiento: "2027-01-01T00:00:00.000Z" } }),
    ).toThrow(ExpedienteInvalidoError);
  });

  it("rechaza un documento de solo espacios en la lista, aunque cumpla el largo mínimo (boundary: min(1) no detecta texto vacío)", () => {
    expect(() => expedienteTmec({ documentos: ["   ", "factura_comercial"] })).toThrow(ExpedienteInvalidoError);
  });
});

describe("documentosFaltantes", () => {
  it("devuelve la lista vacía cuando están todos los documentos del destino", () => {
    expect(documentosFaltantes(expedienteTmec())).toEqual([]);
  });

  it("devuelve exactamente los documentos que faltan para el destino (C1)", () => {
    const expediente = expedienteTmec({ documentos: ["factura_comercial"] });

    expect(documentosFaltantes(expediente)).toEqual(["certificado_origen"]);
  });

  it("no cuenta documentos de otro destino como faltantes del destino declarado", () => {
    const expediente = expedienteTmec({
      documentos: ["certificado_origen", "factura_comercial", "registro_fda"],
    });

    expect(documentosFaltantes(expediente)).toEqual([]);
  });

  it("devuelve los documentos faltantes para destino fda", () => {
    const expediente = expedienteTmec({ destino: "fda", documentos: ["factura_comercial"] });

    expect(documentosFaltantes(expediente)).toEqual(["registro_fda"]);
  });

  it("devuelve los documentos faltantes para destino senasica", () => {
    const expediente = expedienteTmec({ destino: "senasica", documentos: ["factura_comercial"] });

    expect(documentosFaltantes(expediente)).toEqual(["permiso_senasica"]);
  });

  it("con documentos: [] para destino fda, devuelve ambos requisitos como faltantes (hueco: solo se probaba con 1 documento presente)", () => {
    const expediente = expedienteTmec({ destino: "fda", documentos: [] });

    expect(documentosFaltantes(expediente)).toEqual(["registro_fda", "factura_comercial"]);
  });

  it("con documentos: [] para destino senasica, devuelve ambos requisitos como faltantes (hueco: solo se probaba con 1 documento presente)", () => {
    const expediente = expedienteTmec({ destino: "senasica", documentos: [] });

    expect(documentosFaltantes(expediente)).toEqual(["permiso_senasica", "factura_comercial"]);
  });
});

describe("certificadoVencidoOFaltante", () => {
  it("devuelve null cuando el certificado está vigente", () => {
    expect(certificadoVencidoOFaltante(expedienteTmec(), AHORA)).toBeNull();
  });

  it("devuelve certificado_faltante cuando no hay certificado (C4)", () => {
    const expediente = expedienteTmec({ certificadoFitosanitario: null });

    expect(certificadoVencidoOFaltante(expediente, AHORA)).toBe("certificado_faltante");
  });

  it("devuelve certificado_vencido cuando la fecha de vencimiento ya pasó (C3)", () => {
    const expediente = expedienteTmec({
      certificadoFitosanitario: { numero: "CF-1", fechaVencimiento: "2020-01-01T00:00:00.000Z" },
    });

    expect(certificadoVencidoOFaltante(expediente, AHORA)).toBe("certificado_vencido");
  });

  it("devuelve certificado_vencido cuando la fecha de vencimiento es exactamente ahora (no es estrictamente futura)", () => {
    const expediente = expedienteTmec({
      certificadoFitosanitario: { numero: "CF-1", fechaVencimiento: AHORA.toISOString() },
    });

    expect(certificadoVencidoOFaltante(expediente, AHORA)).toBe("certificado_vencido");
  });

  it("rechaza (no aprueba en silencio) cuando ahora es una Date inválida, aunque el certificado esté vencido", () => {
    const expediente = expedienteTmec({
      certificadoFitosanitario: { numero: "CF-1", fechaVencimiento: "2020-01-01T00:00:00.000Z" },
    });
    const ahoraInvalida = new Date("fecha-invalida");

    expect(() => certificadoVencidoOFaltante(expediente, ahoraInvalida)).toThrow(
      ExpedienteInvalidoError,
    );
  });
});

describe("evaluarExpediente", () => {
  it("es apto cuando el certificado es vigente y no faltan documentos (C2)", () => {
    expect(evaluarExpediente(expedienteTmec(), AHORA)).toEqual({ apto: true });
  });

  it("no es apto y lista documentos faltantes cuando le falta un documento del destino (C1)", () => {
    const expediente = expedienteTmec({ documentos: ["factura_comercial"] });

    expect(evaluarExpediente(expediente, AHORA)).toEqual({
      apto: false,
      motivos: ["documentos_faltantes"],
      documentosFaltantes: ["certificado_origen"],
    });
  });

  it("no es apto por certificado vencido aunque el resto esté completo, y bloquea la aprobación (C3)", () => {
    const expediente = expedienteTmec({
      certificadoFitosanitario: { numero: "CF-1", fechaVencimiento: "2020-01-01T00:00:00.000Z" },
    });

    expect(evaluarExpediente(expediente, AHORA)).toEqual({
      apto: false,
      motivos: ["certificado_vencido"],
      documentosFaltantes: [],
    });
  });

  it("no es apto por certificado faltante (C4)", () => {
    const expediente = expedienteTmec({ certificadoFitosanitario: null });

    expect(evaluarExpediente(expediente, AHORA)).toEqual({
      apto: false,
      motivos: ["certificado_faltante"],
      documentosFaltantes: [],
    });
  });

  it("reporta todos los motivos a la vez cuando fallan varias condiciones (Regla 3)", () => {
    const expediente = expedienteTmec({ certificadoFitosanitario: null, documentos: [] });

    const resultado = evaluarExpediente(expediente, AHORA);

    expect(resultado).toEqual({
      apto: false,
      motivos: ["certificado_faltante", "documentos_faltantes"],
      documentosFaltantes: ["certificado_origen", "factura_comercial"],
    });
  });
});
