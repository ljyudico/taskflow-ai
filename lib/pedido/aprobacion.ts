import { z } from "zod";
import type { ItemOrden } from "@/lib/pedido/orden";
import { TransicionInvalidaError, FechaInvalidaError } from "@/lib/pedido/errores";

// Ciclo de vida completo de la orden (H-09). Reemplaza al EstadoOrden de
// lib/pedido/orden.ts (literal único "pendiente_contacto") el día que H-03 se
// actualice para usar determinarEstadoInicial(); hasta entonces coexisten.
export const EstadoOrden = z.enum([
  "pendiente_contacto",
  "pendiente_aprobacion_humana",
  "aprobada",
  "rechazada",
]);
export type EstadoOrden = z.infer<typeof EstadoOrden>;

export function requiereAprobacionHumana(items: ItemOrden[]): boolean {
  return items.some((item) => item.escalon === "licencia");
}

export function determinarEstadoInicial(items: ItemOrden[]): EstadoOrden {
  return requiereAprobacionHumana(items) ? "pendiente_aprobacion_humana" : "pendiente_contacto";
}

function asegurarPendienteAprobacion(estadoActual: EstadoOrden): void {
  if (estadoActual !== "pendiente_aprobacion_humana") {
    throw new TransicionInvalidaError(estadoActual);
  }
}

export const ResultadoAprobacion = z.object({
  estado: z.literal("aprobada"),
  aprobadaEn: z.string().datetime(),
});
export type ResultadoAprobacion = z.infer<typeof ResultadoAprobacion>;

export function aprobarOrden(estadoActual: EstadoOrden, ahora: Date): ResultadoAprobacion {
  asegurarPendienteAprobacion(estadoActual);
  if (Number.isNaN(ahora.getTime())) {
    throw new FechaInvalidaError();
  }
  return { estado: "aprobada", aprobadaEn: ahora.toISOString() };
}

export const ResultadoRechazo = z.object({
  estado: z.literal("rechazada"),
  motivo: z.string().trim().min(1).nullable(),
});
export type ResultadoRechazo = z.infer<typeof ResultadoRechazo>;

export function rechazarOrden(estadoActual: EstadoOrden, motivo: string | null): ResultadoRechazo {
  asegurarPendienteAprobacion(estadoActual);
  const resultado = { estado: "rechazada" as const, motivo };
  return ResultadoRechazo.parse(resultado);
}
