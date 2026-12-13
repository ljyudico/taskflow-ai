import { z } from "zod";
import type { Escalon } from "@/lib/catalogo/paquete";

export const SituacionCliente = z.enum([
  "primera_interaccion",
  "cliente_recurrente_piloto_validado",
  "licencia_vencida_o_por_vencer",
]);
export type SituacionCliente = z.infer<typeof SituacionCliente>;

const ESCALON_POR_SITUACION: Record<SituacionCliente, Escalon> = {
  primera_interaccion: "sprint_diagnostico",
  cliente_recurrente_piloto_validado: "implementacion",
  licencia_vencida_o_por_vencer: "licencia",
};

/**
 * Regla 1 de H-06: sin situación conocida (o una fuera del enum en runtime —
 * `situacion` suele venir de la salida de un agente/LLM, no validada por TS),
 * falla segura hacia primera_interaccion (C4).
 */
export function recomendarEscalon(situacion: SituacionCliente = "primera_interaccion"): Escalon {
  const resultado = SituacionCliente.safeParse(situacion);
  if (!resultado.success) {
    // El default de `situacion` ya resuelve el caso "sin dato" antes de llegar
    // aquí: si safeParse falla, es porque llegó un valor fuera de enum real
    // (típicamente la salida de un agente/LLM degradado), no el caso normal.
    // Se deja rastro para poder detectar esa deriva sin romper el flujo.
    console.warn(
      `[recomendarEscalon] situación fuera de enum, fallback a primera_interaccion: ${JSON.stringify(situacion)}`,
    );
    return ESCALON_POR_SITUACION.primera_interaccion;
  }
  return ESCALON_POR_SITUACION[resultado.data];
}
