import { z } from "zod";
import { Vertical, Escalon } from "@/lib/catalogo/paquete";
import { PreferenciasInvalidasError } from "@/lib/memoria/errores";

export const PreferenciasCliente = z.object({
  vertical: Vertical.nullable(),
  escalonInteres: Escalon.nullable(),
});
export type PreferenciasCliente = z.infer<typeof PreferenciasCliente>;

/** Valida la forma antes de guardar (Regla 3, C5): vertical/escalón deben ser los enums de H-01. */
export function validarPreferencias(datos: unknown): PreferenciasCliente {
  const resultado = PreferenciasCliente.safeParse(datos);
  if (!resultado.success) {
    throw new PreferenciasInvalidasError("La vertical o el escalón de interés no son válidos.");
  }
  return resultado.data;
}
