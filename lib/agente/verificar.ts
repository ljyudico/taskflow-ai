/**
 * Pura (Regla 8 de H-06): compara las cifras que menciona la respuesta contra lo que
 * devolvieron de verdad las herramientas en esa conversación. No vuelve a llamar al
 * modelo ni a una herramienta.
 */
export function respuestaFundamentada(textoRespuesta: string, resultadosHerramientas: unknown[]): boolean {
  const cifras = textoRespuesta.match(/\d[\d.,]*\d|\d/g) ?? [];
  if (cifras.length === 0) {
    return true;
  }
  const textoResultados = JSON.stringify(resultadosHerramientas);
  return cifras.every((cifra) => textoResultados.includes(cifra));
}
