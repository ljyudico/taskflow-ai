import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Paquete } from "@/lib/catalogo/paquete";

const RUTA_CATALOGO = join(import.meta.dirname, "catalogo.json");

/** Carga y valida asesor/catalogo.json con el mismo schema que usa el catálogo del producto. */
export function cargarCatalogo(): Paquete[] {
  const crudo = JSON.parse(readFileSync(RUTA_CATALOGO, "utf8"));
  return Paquete.array().parse(crudo);
}
