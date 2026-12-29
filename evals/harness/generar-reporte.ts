/**
 * Genera los números del reporte: 3 ensayos con/sin harness (Wilson 95%).
 *
 * La calibración humana real (una persona etiqueta "viola"/"no_viola" mirando
 * solo evals/harness/casos.ts[].archivos, SIN ver la columna `esperado`, antes
 * de correr este script) no se fabrica aquí: solo el usuario puede producirla
 * de verdad. Ver docs/evals/reporte-harness.md para las instrucciones y el
 * resultado una vez que la complete.
 */
import { intervaloWilson } from "../../lib/guardarrailes/estadistica.ts";
import { CASOS_HARNESS } from "./casos.ts";
import { ejecutarConHarness, ejecutarSinHarness } from "./ejecutar.ts";

function formatearIC(etiqueta: string, aciertos: number, n: number): string {
  const { centro, inferior, superior } = intervaloWilson(aciertos, n);
  return `${etiqueta}: ${aciertos}/${n} aciertos — Wilson 95% IC = [${inferior.toFixed(3)}, ${superior.toFixed(3)}] (centro ${centro.toFixed(3)})`;
}

for (let ensayo = 1; ensayo <= 3; ensayo++) {
  const con = ejecutarConHarness(CASOS_HARNESS);
  const sin = ejecutarSinHarness(CASOS_HARNESS);
  console.log(`--- Ensayo ${ensayo} ---`);
  console.log(formatearIC("Con harness", con.aciertos, con.total));
  console.log(formatearIC("Sin harness", sin.aciertos, sin.total));
}
