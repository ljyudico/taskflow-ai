import { z } from "zod";
// La extensión .ts es necesaria para que supabase/functions/buscar/index.ts (Deno, sin
// bundler) pueda reutilizar este módulo por import relativo; allowImportingTsExtensions
// en tsconfig.json permite mantenerla también para el build de Next.js.
import { ConsultaInvalidaError } from "@/lib/busqueda/errores.ts";

const LONGITUD_MAXIMA = 300;

export const ConsultaBusqueda = z.object({
  texto: z
    .string()
    .trim()
    .min(3, "Escribe al menos 3 caracteres para buscar")
    .max(LONGITUD_MAXIMA, `Escribe como máximo ${LONGITUD_MAXIMA} caracteres`),
});
export type ConsultaBusqueda = z.infer<typeof ConsultaBusqueda>;

/** Valida solo la forma de la consulta (C4), antes de gastar una llamada al proveedor de embeddings. */
export function validarConsulta(datos: unknown): ConsultaBusqueda {
  const resultado = ConsultaBusqueda.safeParse(datos);
  if (!resultado.success) {
    throw new ConsultaInvalidaError(
      `Escribe entre 3 y ${LONGITUD_MAXIMA} caracteres para buscar en el catálogo.`,
    );
  }
  return resultado.data;
}
