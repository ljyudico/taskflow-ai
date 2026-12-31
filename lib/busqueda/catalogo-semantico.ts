import type { Vertical, Paquete } from "@/lib/catalogo/paquete.ts";

export type ResultadoBusqueda = {
  paquete: Paquete;
  similitud: number;
};

const PALABRAS_POR_VERTICAL: Record<Vertical, string[]> = {
  manufactura: ["manufactura", "planta", "mantenimiento", "producción"],
  agroindustria: ["agro", "agroindustria", "cosecha", "exportación", "campo"],
  finanzas_fiscal: ["finanza", "fiscal", "factura", "impuesto", "contab"],
};

/** Detecta si el texto de la consulta menciona o implica una vertical (Regla 3 de H-05). */
export function detectarVerticalMencionada(texto: string): Vertical | undefined {
  const normalizado = texto.toLowerCase();
  for (const [vertical, palabras] of Object.entries(PALABRAS_POR_VERTICAL) as [Vertical, string[]][]) {
    if (palabras.some((palabra) => normalizado.includes(palabra))) {
      return vertical;
    }
  }
  return undefined;
}

/** Por debajo de esto, un paquete no se considera relevante (Regla 4 de H-05). Única fuente de verdad: quien llame a buscar_paquetes_semanticos debe reutilizar esta constante, no hardcodear el umbral. */
export const UMBRAL_SIMILITUD = 0.5;

/** Descarta candidatos por debajo del umbral de relevancia (Regla 4 de H-05). */
export function filtrarPorUmbral(
  candidatos: ResultadoBusqueda[],
  umbral: number = UMBRAL_SIMILITUD,
): ResultadoBusqueda[] {
  return candidatos.filter((candidato) => candidato.similitud >= umbral);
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
