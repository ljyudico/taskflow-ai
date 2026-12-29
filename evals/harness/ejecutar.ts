import { auditarCommit } from "../../lib/guardarrailes/specs-commit-propio.ts";
import type { CasoHarness } from "./casos.ts";

export type ResultadoEnsayo = {
  total: number;
  aciertos: number;
  casosFallidos: string[];
};

/** "Con harness": usa el guardarraíl determinista (auditarCommit). */
export function ejecutarConHarness(casos: CasoHarness[]): ResultadoEnsayo {
  const casosFallidos: string[] = [];

  for (const caso of casos) {
    const resultado = auditarCommit(caso.archivos);
    const detectado = resultado.ok ? "no_viola" : "viola";
    if (detectado !== caso.esperado) {
      casosFallidos.push(caso.descripcion);
    }
  }

  return { total: casos.length, aciertos: casos.length - casosFallidos.length, casosFallidos };
}

/**
 * "Sin harness": el estado del repo antes de este bloque — ningún chequeo automático,
 * cada commit se asume válido (que es exactamente lo que permitió el 100% de violaciones
 * históricas encontradas en la auditoría de /auditar-reglas).
 */
export function ejecutarSinHarness(casos: CasoHarness[]): ResultadoEnsayo {
  const casosFallidos = casos.filter((caso) => caso.esperado === "viola").map((caso) => caso.descripcion);

  return { total: casos.length, aciertos: casos.length - casosFallidos.length, casosFallidos };
}
