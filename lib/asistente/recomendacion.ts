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

/** Regla 1 de H-06: sin situación conocida, falla segura hacia primera_interaccion (C4). */
export function recomendarEscalon(situacion: SituacionCliente = "primera_interaccion"): Escalon {
  return ESCALON_POR_SITUACION[situacion];
}
