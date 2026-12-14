import { z } from "zod";
import { TelemetriaInvalidaError } from "@/lib/diagnostico/errores";

export const LecturaSensor = z.object({
  sensorId: z.string().trim().min(1),
  valor: z.number().finite(),
  timestamp: z.string().datetime(),
});
export type LecturaSensor = z.infer<typeof LecturaSensor>;

export const TelemetriaLinea = z.object({
  lineaId: z.string().trim().min(1),
  lecturas: z.array(LecturaSensor),
});
export type TelemetriaLinea = z.infer<typeof TelemetriaLinea>;

export const SENSORES_MINIMOS = ["temperatura", "vibracion", "presion"] as const;

export function validarTelemetria(datos: unknown): TelemetriaLinea {
  const resultado = TelemetriaLinea.safeParse(datos);
  if (!resultado.success) {
    throw new TelemetriaInvalidaError(
      resultado.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
    );
  }
  return resultado.data;
}

export function sensoresFaltantes(telemetria: TelemetriaLinea): string[] {
  const presentes = new Set(telemetria.lecturas.map((lectura) => lectura.sensorId));
  return SENSORES_MINIMOS.filter((sensorId) => !presentes.has(sensorId));
}

export function puedeDiagnosticar(telemetria: TelemetriaLinea): boolean {
  return sensoresFaltantes(telemetria).length === 0;
}
