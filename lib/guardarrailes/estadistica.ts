/** Intervalo de Wilson (95%) y kappa de Cohen, para los evals del harness y del asesor. */

const Z_95 = 1.959963984540054;

export type IntervaloConfianza = {
  centro: number;
  inferior: number;
  superior: number;
};

/** Intervalo de Wilson al 95% para una proporción de aciertos/n ensayos. */
export function intervaloWilson(aciertos: number, n: number): IntervaloConfianza {
  if (n <= 0) {
    throw new Error("n debe ser mayor que 0");
  }
  if (aciertos < 0 || aciertos > n) {
    throw new Error("aciertos debe estar entre 0 y n");
  }

  const pHat = aciertos / n;
  const z2 = Z_95 ** 2;
  const denominador = 1 + z2 / n;
  const centro = (pHat + z2 / (2 * n)) / denominador;
  const margen = (Z_95 / denominador) * Math.sqrt(pHat * (1 - pHat) / n + z2 / (4 * n ** 2));

  return { centro, inferior: Math.max(0, centro - margen), superior: Math.min(1, centro + margen) };
}

/** Kappa de Cohen entre dos jueces que etiquetan los mismos casos con true/false. */
export function cohenKappa(juezA: boolean[], juezB: boolean[]): number {
  if (juezA.length === 0 || juezB.length === 0) {
    throw new Error("las listas de etiquetas no pueden estar vacías");
  }
  if (juezA.length !== juezB.length) {
    throw new Error("los dos jueces deben etiquetar la misma cantidad de casos");
  }

  const n = juezA.length;
  let ambosTrue = 0;
  let ambosFalse = 0;
  let soloA = 0;
  let soloB = 0;

  for (let i = 0; i < n; i++) {
    if (juezA[i] && juezB[i]) ambosTrue++;
    else if (!juezA[i] && !juezB[i]) ambosFalse++;
    else if (juezA[i] && !juezB[i]) soloA++;
    else soloB++;
  }

  const trueA = ambosTrue + soloA;
  const trueB = ambosTrue + soloB;
  const falseA = n - trueA;
  const falseB = n - trueB;

  const observado = (ambosTrue + ambosFalse) / n;
  const esperado = (trueA / n) * (trueB / n) + (falseA / n) * (falseB / n);

  // esperado === 1 solo pasa cuando ningún juez tiene variabilidad (ambos etiquetan
  // todo igual): kappa es matemáticamente 0/0, no 1 — devolver 1 ahí presentaría un
  // "acuerdo perfecto" trivial (sin información real) como si fuera alta confiabilidad.
  if (esperado === 1) {
    return NaN;
  }

  return (observado - esperado) / (1 - esperado);
}
