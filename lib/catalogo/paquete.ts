import { z } from "zod";

export const Vertical = z.enum(["manufactura", "agroindustria", "finanzas_fiscal"]);
export type Vertical = z.infer<typeof Vertical>;

export const Escalon = z.enum(["sprint_diagnostico", "implementacion", "licencia"]);
export type Escalon = z.infer<typeof Escalon>;

export const Paquete = z
  .object({
    id: z.string().uuid(),
    nombre: z.string().min(2).max(120),
    vertical: Vertical,
    escalon: Escalon,
    descripcion: z.string().min(1),
    precioDesde: z.number().positive().nullable(),
    precioHasta: z.number().positive().nullable(),
    moneda: z.literal("USD"),
    disponible: z.boolean(),
  })
  .refine((p) => p.escalon === "sprint_diagnostico" || (p.precioDesde === null && p.precioHasta === null), {
    message: "Solo Sprint de diagnóstico puede tener precio fijo",
  })
  .refine(
    (p) =>
      p.escalon !== "sprint_diagnostico" ||
      (p.precioDesde !== null && p.precioHasta !== null && p.precioDesde <= p.precioHasta),
    { message: "Sprint de diagnóstico necesita precioDesde y precioHasta cargados, con precioDesde <= precioHasta" },
  );
export type Paquete = z.infer<typeof Paquete>;
