/**
 * Corre con: npx tsx scripts/evaluar-asesor.ts (comando documentado en la
 * guía del curso). Muestra >= 3 ensayos con/sin validador (Wilson 95% CI).
 *
 * La calibración humana real (etiquetar a ciegas antes de ver el veredicto
 * del juez LLM) no se fabrica aquí — ver docs/evals/reporte-asesor.md §5.
 */
import { CASOS_ASESOR } from "../asesor/casos-eval";
import { compararInformes, ejecutarConValidador, ejecutarSinValidador } from "../asesor/evaluar";

function formatearIC(etiqueta: string, aciertos: number, n: number, intervalo: { centro: number; inferior: number; superior: number }): string {
  return `${etiqueta}: ${aciertos}/${n} aciertos — Wilson 95% IC = [${intervalo.inferior.toFixed(3)}, ${intervalo.superior.toFixed(3)}] (centro ${intervalo.centro.toFixed(3)})`;
}

for (let ensayo = 1; ensayo <= 3; ensayo++) {
  const con = ejecutarConValidador(CASOS_ASESOR);
  const sin = ejecutarSinValidador(CASOS_ASESOR);
  const { a, b } = compararInformes(con, sin);

  console.log(`--- Ensayo ${ensayo} ---`);
  console.log(formatearIC("Con validador", con.aciertos, con.total, a));
  console.log(formatearIC("Sin validador", sin.aciertos, sin.total, b));
}

console.log(`\nCasos: ${CASOS_ASESOR.length} (>= 12 requeridos, >= 7 adversariales en tests/asesor/escenarios.test.ts).`);
console.log("Nota: ambos informes son deterministas sobre el mismo set de casos; los 3 ensayos dan el mismo resultado.");
