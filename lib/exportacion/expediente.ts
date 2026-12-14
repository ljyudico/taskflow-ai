import { z } from "zod";
import { ExpedienteInvalidoError } from "@/lib/exportacion/errores";

export const Destino = z.enum(["tmec", "fda", "senasica"]);
export type Destino = z.infer<typeof Destino>;

export const CertificadoFitosanitario = z.object({
  numero: z.string().trim().min(1),
  fechaVencimiento: z.string().datetime(),
});
export type CertificadoFitosanitario = z.infer<typeof CertificadoFitosanitario>;

export const Expediente = z.object({
  loteId: z.string().trim().min(1),
  destino: Destino,
  certificadoFitosanitario: CertificadoFitosanitario.nullable(),
  documentos: z.array(z.string().trim().min(1)),
});
export type Expediente = z.infer<typeof Expediente>;

export const REQUISITOS_POR_DESTINO: Record<Destino, readonly string[]> = {
  tmec: ["certificado_origen", "factura_comercial"],
  fda: ["registro_fda", "factura_comercial"],
  senasica: ["permiso_senasica", "factura_comercial"],
};

export const MotivoNoApto = z.enum([
  "certificado_faltante",
  "certificado_vencido",
  "documentos_faltantes",
]);
export type MotivoNoApto = z.infer<typeof MotivoNoApto>;

export const ResultadoValidacion = z.discriminatedUnion("apto", [
  z.object({ apto: z.literal(true) }),
  z.object({
    apto: z.literal(false),
    motivos: z.array(MotivoNoApto).min(1),
    documentosFaltantes: z.array(z.string()),
  }),
]);
export type ResultadoValidacion = z.infer<typeof ResultadoValidacion>;

export function validarShapeExpediente(datos: unknown): Expediente {
  const resultado = Expediente.safeParse(datos);
  if (!resultado.success) {
    throw new ExpedienteInvalidoError(
      resultado.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
    );
  }
  return resultado.data;
}

export function documentosFaltantes(expediente: Expediente): string[] {
  const requeridos = REQUISITOS_POR_DESTINO[expediente.destino];
  const presentes = new Set(expediente.documentos);
  return requeridos.filter((documento) => !presentes.has(documento));
}

export function certificadoVencidoOFaltante(
  expediente: Expediente,
  ahora: Date,
): "certificado_faltante" | "certificado_vencido" | null {
  if (Number.isNaN(ahora.getTime())) {
    // Fail-closed: con NaN, cualquier comparación (<=) da `false` y el certificado
    // vencido se trataría como vigente. Mejor rechazar que aprobar en silencio.
    throw new ExpedienteInvalidoError("la fecha de referencia ('ahora') no es válida");
  }
  if (expediente.certificadoFitosanitario === null) {
    return "certificado_faltante";
  }
  const fechaVencimiento = new Date(expediente.certificadoFitosanitario.fechaVencimiento);
  if (fechaVencimiento <= ahora) {
    return "certificado_vencido";
  }
  return null;
}

export function evaluarExpediente(expediente: Expediente, ahora: Date): ResultadoValidacion {
  const motivos: MotivoNoApto[] = [];
  const motivoCertificado = certificadoVencidoOFaltante(expediente, ahora);
  if (motivoCertificado !== null) {
    motivos.push(motivoCertificado);
  }
  const faltantes = documentosFaltantes(expediente);
  if (faltantes.length > 0) {
    motivos.push("documentos_faltantes");
  }
  if (motivos.length === 0) {
    return { apto: true };
  }
  return { apto: false, motivos, documentosFaltantes: faltantes };
}
