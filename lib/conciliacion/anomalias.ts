import { z } from "zod";
import { LoteInvalidoError } from "@/lib/conciliacion/errores";

export const Fuente = z.enum(["banco", "sat", "libro_contable"]);
export type Fuente = z.infer<typeof Fuente>;

export const Movimiento = z.object({
  id: z.string().min(1),
  fuente: Fuente,
  referencia: z.string().min(1),
  monto: z.number().finite(),
  fecha: z.string().datetime(),
});
export type Movimiento = z.infer<typeof Movimiento>;

export const TipoAnomalia = z.enum(["descuadre", "duplicado", "fuera_de_patron"]);
export type TipoAnomalia = z.infer<typeof TipoAnomalia>;

export const Anomalia = z.object({
  movimientoId: z.string(),
  referencia: z.string(),
  tipo: TipoAnomalia,
  regla: z.string(),
});
export type Anomalia = z.infer<typeof Anomalia>;

export const PatronDescartado = z.object({
  tipo: TipoAnomalia,
  referencia: z.string(),
});
export type PatronDescartado = z.infer<typeof PatronDescartado>;

// Invariante asumida por `detectarDescuadres`: debe ser múltiplo exacto de 0.01
// (comparación en centavos enteros vía Math.round(x*100) para evitar ruido de
// punto flotante). Si se cambia a un valor no múltiplo de centavo, la tolerancia
// efectiva se redondea en silencio — no cambiar sin revisar esa función.
export const TOLERANCIA_DESCUADRE = 0.01;
// Factor sobre un promedio "leave-one-out" (excluye el propio monto del promedio):
// así un outlier no infla su propio umbral de comparación. Ver detectarFueraDePatron.
export const FACTOR_FUERA_DE_PATRON = 3;

export function validarLote(datos: unknown): Movimiento[] {
  const resultado = z.array(Movimiento).safeParse(datos);
  if (!resultado.success) {
    throw new LoteInvalidoError(
      resultado.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
    );
  }
  return resultado.data;
}

export function detectarDescuadres(movimientos: Movimiento[]): Anomalia[] {
  const porReferencia = new Map<string, Movimiento[]>();
  for (const movimiento of movimientos) {
    const lista = porReferencia.get(movimiento.referencia) ?? [];
    lista.push(movimiento);
    porReferencia.set(movimiento.referencia, lista);
  }

  const anomalias: Anomalia[] = [];
  for (const [referencia, grupo] of porReferencia) {
    // Regla 1: el descuadre solo aplica cuando la referencia aparece en más de una fuente.
    if (new Set(grupo.map((m) => m.fuente)).size < 2) {
      continue;
    }
    const montos = grupo.map((m) => m.monto);
    const max = Math.max(...montos);
    const min = Math.min(...montos);
    // Se compara en centavos enteros para evitar ruido de punto flotante
    // (ej. 100.01 - 100 === 0.010000000000005115 en IEEE-754, no 0.01 exacto).
    const diferenciaCentavos = Math.round((max - min) * 100);
    const toleranciaCentavos = Math.round(TOLERANCIA_DESCUADRE * 100);
    if (diferenciaCentavos > toleranciaCentavos) {
      for (const movimiento of grupo) {
        anomalias.push({
          movimientoId: movimiento.id,
          referencia,
          tipo: "descuadre",
          regla: `Diferencia de ${(max - min).toFixed(2)} entre fuentes supera la tolerancia de ${TOLERANCIA_DESCUADRE}`,
        });
      }
    }
  }
  return anomalias;
}

export function detectarDuplicados(movimientos: Movimiento[]): Anomalia[] {
  const vistos = new Set<string>();
  const anomalias: Anomalia[] = [];
  for (const movimiento of movimientos) {
    const clave = `${movimiento.fuente}:${movimiento.referencia}:${movimiento.monto}`;
    if (vistos.has(clave)) {
      anomalias.push({
        movimientoId: movimiento.id,
        referencia: movimiento.referencia,
        tipo: "duplicado",
        regla: `Mismo monto y referencia ya registrado para la fuente ${movimiento.fuente}`,
      });
    } else {
      vistos.add(clave);
    }
  }
  return anomalias;
}

export function detectarFueraDePatron(movimientos: Movimiento[]): Anomalia[] {
  if (movimientos.length < 2) {
    return [];
  }

  const sumaTotal = movimientos.reduce((suma, m) => suma + Math.abs(m.monto), 0);
  const anomalias: Anomalia[] = [];
  for (const movimiento of movimientos) {
    const promedioResto = (sumaTotal - Math.abs(movimiento.monto)) / (movimientos.length - 1);
    const umbral = promedioResto * FACTOR_FUERA_DE_PATRON;
    if (Math.abs(movimiento.monto) > umbral) {
      anomalias.push({
        movimientoId: movimiento.id,
        referencia: movimiento.referencia,
        tipo: "fuera_de_patron",
        regla: `Monto absoluto supera ${FACTOR_FUERA_DE_PATRON}x el promedio del resto del lote (${promedioResto.toFixed(2)})`,
      });
    }
  }
  return anomalias;
}

export function detectarAnomalias(movimientos: Movimiento[]): Anomalia[] {
  return [
    ...detectarDescuadres(movimientos),
    ...detectarDuplicados(movimientos),
    ...detectarFueraDePatron(movimientos),
  ];
}

export function filtrarAnomaliasDescartadas(
  anomalias: Anomalia[],
  descartados: PatronDescartado[],
): Anomalia[] {
  const clavesDescartadas = new Set(descartados.map((d) => `${d.tipo}:${d.referencia}`));
  return anomalias.filter((a) => !clavesDescartadas.has(`${a.tipo}:${a.referencia}`));
}
