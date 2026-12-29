/**
 * Intervalo de Wilson (95%), para el eval del asesor. Copia mínima de
 * lib/guardarrailes/estadistica.ts (Bloque A, aún no mergeado a main) — se
 * duplica a propósito para que este PR no dependa de que el otro se mergee
 * primero; cuando ambos estén en main, unificar en un solo módulo compartido.
 */

const Z_95 = 1.959963984540054;

export type IntervaloConfianza = {
  centro: number;
  inferior: number;
  superior: number;
};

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
