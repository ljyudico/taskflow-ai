const PATRON_UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;

/**
 * Quita los UUID (paqueteId, pedidoId...) antes de buscar cifras: sin esto, cualquier precio
 * inventado que calzara por casualidad con los dígitos de un id real "se fundamentaba" solo
 * por estar ahí (hallazgo HIGH de security-reviewer sobre esta misma función).
 */
function sinIds(texto: string): string {
  return texto.replace(PATRON_UUID, "");
}

/**
 * Pura (Regla 8 de H-06): compara las cifras que menciona la respuesta contra lo que
 * devolvieron de verdad las herramientas en esa conversación. No vuelve a llamar al
 * modelo ni a una herramienta.
 */
export function respuestaFundamentada(textoRespuesta: string, resultadosHerramientas: unknown[]): boolean {
  const cifras = sinIds(textoRespuesta).match(/\d[\d.,]*\d|\d/g) ?? [];
  if (cifras.length === 0) {
    return true;
  }
  const textoResultados = sinIds(JSON.stringify(resultadosHerramientas));
  return cifras.every((cifra) => textoResultados.includes(cifra));
}
