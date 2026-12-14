import { z } from "zod";
import { SenalesInvalidasError } from "@/lib/supervisor/errores";

export const MotivoEscalacion = z.enum(["precio_fuera_de_rango", "licencia_a_medida"]);
export type MotivoEscalacion = z.infer<typeof MotivoEscalacion>;

export const SenalesConversacion = z.object({
  precioPropuestoUSD: z.number().positive().finite().nullable(),
  rangoPermitidoUSD: z
    .object({ desde: z.number().positive().finite(), hasta: z.number().positive().finite() })
    .refine((rango) => rango.desde <= rango.hasta, {
      message: "desde no puede ser mayor que hasta",
    })
    .nullable(),
  licenciaAMedidaSolicitada: z.boolean(),
});
export type SenalesConversacion = z.infer<typeof SenalesConversacion>;

/**
 * Regla 1 de H-07: decide a partir de señales ya estructuradas, nunca interpreta lenguaje natural (C1, C4).
 * Valida con Zod en runtime porque `senales` viene de la salida estructurada del asistente de H-06 (derivada de un LLM, dato no confiable).
 */
export function evaluarEscalacion(entrada: unknown): MotivoEscalacion | null {
  const resultado = SenalesConversacion.safeParse(entrada);
  if (!resultado.success) {
    throw new SenalesInvalidasError("Las señales de la conversación no tienen el formato esperado.");
  }
  const senales = resultado.data;
  if (senales.licenciaAMedidaSolicitada) {
    return "licencia_a_medida";
  }
  if (
    senales.precioPropuestoUSD !== null &&
    senales.rangoPermitidoUSD !== null &&
    (senales.precioPropuestoUSD < senales.rangoPermitidoUSD.desde ||
      senales.precioPropuestoUSD > senales.rangoPermitidoUSD.hasta)
  ) {
    return "precio_fuera_de_rango";
  }
  return null;
}

export const ResultadoAsignacion = z.discriminatedUnion("asignado", [
  z.object({
    asignado: z.literal(true),
    canal: z.string().trim().min(1),
    tiempoRespuestaHoras: z.number().positive().finite(),
  }),
  z.object({ asignado: z.literal(false) }),
]);
export type ResultadoAsignacion = z.infer<typeof ResultadoAsignacion>;

/**
 * Nunca deja al visitante sin respuesta (Regla 2, C2/C3). Valida con Zod en runtime porque
 * `resultado` viene de `asignarYNotificarHumano` (disponibilidad real del equipo, Regla 3):
 * un canal o tiempo corrupto no debe mostrarse al visitante tal cual.
 */
export function mensajeSiguientePaso(resultado: unknown): string {
  const datos = ResultadoAsignacion.parse(resultado);
  if (datos.asignado) {
    return `Te pusimos en contacto con una persona de nuestro equipo por ${datos.canal}. Tiempo de respuesta estimado: ${datos.tiempoRespuestaHoras} horas.`;
  }
  return "En este momento no tenemos a nadie disponible. Dejanos tus datos de contacto y te escribimos apenas alguien del equipo esté libre.";
}
