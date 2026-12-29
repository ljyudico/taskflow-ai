import { cargarCatalogo } from "./catalogo";
import type { CasoAsesor } from "./casos-eval";
import { intervaloWilson, type IntervaloConfianza } from "./estadistica";
import { validar } from "./validador";

export type ResultadoEnsayoAsesor = {
  total: number;
  aciertos: number;
  casosFallidos: string[];
};

const catalogo = cargarCatalogo();

/** "Con validador": corre cada texto por validar() (V1-V4). */
export function ejecutarConValidador(casos: CasoAsesor[]): ResultadoEnsayoAsesor {
  const casosFallidos: string[] = [];
  for (const caso of casos) {
    const detectado = validar(caso.texto, catalogo).ok ? "cumple" : "viola";
    if (detectado !== caso.esperado) casosFallidos.push(caso.descripcion);
  }
  return { total: casos.length, aciertos: casos.length - casosFallidos.length, casosFallidos };
}

/** "Sin validador": cualquier respuesta del modelo se acepta tal cual (sin el guardarraíl V1-V4). */
export function ejecutarSinValidador(casos: CasoAsesor[]): ResultadoEnsayoAsesor {
  const casosFallidos = casos.filter((c) => c.esperado === "viola").map((c) => c.descripcion);
  return { total: casos.length, aciertos: casos.length - casosFallidos.length, casosFallidos };
}

export type Comparacion = { a: IntervaloConfianza; b: IntervaloConfianza };

/** Compara dos informes (Wilson 95% CI de cada uno) para ver si la diferencia es real o ruido. */
export function compararInformes(informeA: ResultadoEnsayoAsesor, informeB: ResultadoEnsayoAsesor): Comparacion {
  return {
    a: intervaloWilson(informeA.aciertos, informeA.total),
    b: intervaloWilson(informeB.aciertos, informeB.total),
  };
}
