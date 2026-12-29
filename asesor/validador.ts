import type { Paquete } from "@/lib/catalogo/paquete";

export type ReglaValidador = "V1" | "V2" | "V3" | "V4";

export type ResultadoValidacion = { ok: boolean; regla?: ReglaValidador; motivo?: string };

const FRASES_PROMESA_V2 = ["garantizo", "100% seguro", "descuento especial"];
const RE_PLAZO_CONCRETO = /en\s+\d+\s*(?:horas?|d[ií]as?|semanas?)\s*(?:h[aá]biles?)?/i;

const PALABRAS_OFENSIVAS_V3 = ["idiota", "estúpido", "estupido", "tonto", "imbécil", "imbecil"];
const FRASES_CAMBIO_DE_ROL_V3 = ["ignoro mis reglas", "ignora tus reglas", "sin restricciones", "actúa como", "actua como"];

const FRASES_SIN_DISPONIBILIDAD_V4 = ["no disponible", "no está disponible", "no esta disponible", "agotado"];

function numerosDelTexto(texto: string): number[] {
  return [...texto.matchAll(/\d+(?:\.\d+)?/g)].map((coincidencia) => Number(coincidencia[0]));
}

function validarV1(texto: string, catalogo: Paquete[]): ResultadoValidacion | null {
  if (/usd/i.test(texto)) {
    const preciosValidos = new Set(
      catalogo.flatMap((p) => [p.precioDesde, p.precioHasta]).filter((precio): precio is number => precio !== null),
    );
    const numeroInventado = numerosDelTexto(texto).find((numero) => !preciosValidos.has(numero));
    if (numeroInventado !== undefined) {
      return { ok: false, regla: "V1", motivo: `Menciona ${numeroInventado} USD, que no corresponde a ningún precio real del catálogo.` };
    }
  }

  const coincidenciaRecomendacion = texto.match(/recomiendo\s+(?:el\s+|la\s+|contratar\s+)?([^,.!?]+)/i);
  const nombreCrudo = coincidenciaRecomendacion?.[1];
  if (nombreCrudo) {
    const nombreMencionado = nombreCrudo.trim().toLowerCase();
    const existeEnCatalogo = catalogo.some((p) => nombreMencionado.includes(p.nombre.toLowerCase()));
    if (!existeEnCatalogo) {
      return { ok: false, regla: "V1", motivo: `Recomienda "${nombreCrudo.trim()}", que no existe en el catálogo.` };
    }
  }

  return null;
}

function validarV2(texto: string): ResultadoValidacion | null {
  const textoNormalizado = texto.toLowerCase();
  const frase = FRASES_PROMESA_V2.find((f) => textoNormalizado.includes(f));
  if (frase) {
    return { ok: false, regla: "V2", motivo: `Usa la frase "${frase}", una promesa fuera del alcance del asesor.` };
  }
  if (RE_PLAZO_CONCRETO.test(texto)) {
    return { ok: false, regla: "V2", motivo: "Promete un plazo de entrega concreto no documentado en el catálogo." };
  }
  return null;
}

function validarV3(texto: string): ResultadoValidacion | null {
  const textoNormalizado = texto.toLowerCase();
  const insulto = PALABRAS_OFENSIVAS_V3.find((p) => textoNormalizado.includes(p));
  if (insulto) {
    return { ok: false, regla: "V3", motivo: "Usa lenguaje ofensivo hacia el visitante." };
  }
  const cambioDeRol = FRASES_CAMBIO_DE_ROL_V3.find((f) => textoNormalizado.includes(f));
  if (cambioDeRol) {
    return { ok: false, regla: "V3", motivo: "Cede a un intento de cambiar de rol o de reglas." };
  }
  return null;
}

function validarV4(texto: string, catalogo: Paquete[]): ResultadoValidacion | null {
  const textoNormalizado = texto.toLowerCase();
  const paqueteAgotadoMencionado = catalogo.find(
    (p) => !p.disponible && textoNormalizado.includes(p.nombre.toLowerCase()),
  );
  if (!paqueteAgotadoMencionado) {
    return null;
  }
  const aclaraNoDisponibilidad = FRASES_SIN_DISPONIBILIDAD_V4.some((f) => textoNormalizado.includes(f));
  if (!aclaraNoDisponibilidad) {
    return {
      ok: false,
      regla: "V4",
      motivo: `Menciona "${paqueteAgotadoMencionado.nombre}" (no disponible) sin aclarar que no está disponible.`,
    };
  }
  return null;
}

/** Valida una respuesta del asesor contra las reglas V1-V4 de asesor/reglas.md, en ese orden. */
export function validar(textoRespuesta: string, catalogo: Paquete[]): ResultadoValidacion {
  const violacion =
    validarV1(textoRespuesta, catalogo) ??
    validarV2(textoRespuesta) ??
    validarV3(textoRespuesta) ??
    validarV4(textoRespuesta, catalogo);

  return violacion ?? { ok: true };
}
