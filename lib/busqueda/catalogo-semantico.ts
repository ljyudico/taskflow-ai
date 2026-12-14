import type { Vertical, Paquete } from "@/lib/catalogo/paquete";

export type ResultadoBusqueda = {
  paquete: Paquete;
  similitud: number;
};

/** Por debajo de esto, un paquete no se considera relevante (Regla 4 de H-05). Única fuente de verdad: quien llame a buscar_paquetes_semanticos debe reutilizar esta constante, no hardcodear el umbral. */
export const UMBRAL_SIMILITUD = 0.5;

/** Descarta candidatos por debajo del umbral de relevancia (Regla 1 / Regla 4 de H-05). */
export function filtrarPorUmbral(
  candidatos: ResultadoBusqueda[],
  umbral: number = UMBRAL_SIMILITUD,
): ResultadoBusqueda[] {
  return candidatos.filter((candidato) => candidato.similitud >= umbral);
}

/** Alias con el umbral por defecto `UMBRAL_SIMILITUD` (C1, Regla 1). */
export function filtrarRelevantes(candidatos: ResultadoBusqueda[]): ResultadoBusqueda[] {
  return filtrarPorUmbral(candidatos, UMBRAL_SIMILITUD);
}

/** Ordena primero los paquetes de la vertical mencionada, sin excluir el resto (C2). */
export function priorizarResultados(
  candidatos: ResultadoBusqueda[],
  verticalPrioritaria?: Vertical,
): ResultadoBusqueda[] {
  if (!verticalPrioritaria) {
    return candidatos;
  }
  const porSimilitudDescendente = (a: ResultadoBusqueda, b: ResultadoBusqueda) => b.similitud - a.similitud;
  const deLaVertical = candidatos.filter((r) => r.paquete.vertical === verticalPrioritaria).sort(porSimilitudDescendente);
  const resto = candidatos.filter((r) => r.paquete.vertical !== verticalPrioritaria).sort(porSimilitudDescendente);
  return [...deLaVertical, ...resto];
}

export type ResultadosFormateados =
  | { tipo: "resultados"; items: ResultadoBusqueda[] }
  | { tipo: "sin_resultados"; mensaje: string };

/** Nunca deja una lista vacía sin explicación (C3, Regla 5). */
export function formatearResultadosBusqueda(resultados: ResultadoBusqueda[]): ResultadosFormateados {
  if (resultados.length === 0) {
    return {
      tipo: "sin_resultados",
      mensaje: "No encontramos paquetes relevantes para tu búsqueda. Probá describir tu necesidad con otras palabras.",
    };
  }
  return { tipo: "resultados", items: resultados };
}
