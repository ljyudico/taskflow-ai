// H-05 · Búsqueda semántica del catálogo (ver specs/H-05.md). Acceso público: la plataforma
// ya exige un JWT válido (anon o autenticado) para invocar cualquier Edge Function — no hay
// lógica de usuario aquí, igual que Regla 1 de H-05 ("sin sesión").
//
// Reutiliza por import relativo (ver deno.json: mapea "@/" a la raíz del proyecto y "zod" a
// npm:zod) la lógica pura ya probada por unidad en lib/busqueda/, en vez de duplicarla:
// generarEmbeddingConsulta no puede vivir ahí porque Supabase.ai solo existe en este runtime.
import { createClient } from "npm:@supabase/supabase-js@2";
import { validarConsulta } from "@/lib/busqueda/consulta.ts";
import { ConsultaInvalidaError } from "@/lib/busqueda/errores.ts";
import {
  filtrarPorUmbral,
  priorizarResultados,
  formatearResultadosBusqueda,
  type ResultadoBusqueda,
} from "@/lib/busqueda/catalogo-semantico.ts";
import type { Paquete, Vertical } from "@/lib/catalogo/paquete.ts";

const LONGITUD_MAXIMA = 300;

declare const Supabase: {
  ai: { Session: new (modelo: string) => { run(texto: string, opciones?: Record<string, unknown>): Promise<number[]> } };
};

const PALABRAS_POR_VERTICAL: Record<Vertical, string[]> = {
  manufactura: ["manufactura", "planta", "mantenimiento", "producción"],
  agroindustria: ["agro", "agroindustria", "cosecha", "exportación", "campo"],
  finanzas_fiscal: ["finanza", "fiscal", "factura", "impuesto", "contab"],
};

function detectarVerticalMencionada(texto: string): Vertical | undefined {
  const normalizado = texto.toLowerCase();
  for (const [vertical, palabras] of Object.entries(PALABRAS_POR_VERTICAL) as [Vertical, string[]][]) {
    if (palabras.some((palabra) => normalizado.includes(palabra))) {
      return vertical;
    }
  }
  return undefined;
}

type FilaBusqueda = Omit<Paquete, "precioDesde" | "precioHasta"> & {
  precio_desde: string | number | null;
  precio_hasta: string | number | null;
  similitud: number;
};

Deno.serve(async (req) => {
  let cuerpo: unknown;
  try {
    cuerpo = await req.json();
  } catch {
    return Response.json({ error: "El cuerpo debe ser JSON con { texto: string }." }, { status: 400 });
  }

  const texto = (cuerpo as { texto?: unknown })?.texto;
  if (typeof texto === "string" && texto.length > LONGITUD_MAXIMA) {
    return Response.json({ error: `La consulta es demasiado larga (máximo ${LONGITUD_MAXIMA} caracteres).` }, { status: 400 });
  }

  let consulta: { texto: string };
  try {
    consulta = validarConsulta(cuerpo);
  } catch (error) {
    if (error instanceof ConsultaInvalidaError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }

  const cliente = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const modelo = new Supabase.ai.Session("gte-small");
  const embeddingConsulta = await modelo.run(consulta.texto, { mean_pool: true, normalize: true });

  const { data, error } = await cliente.rpc("buscar_paquetes_semanticos", {
    consulta: embeddingConsulta,
  });

  if (error) {
    return Response.json({ error: `No se pudo buscar en el catálogo: ${error.message}` }, { status: 500 });
  }

  const candidatos: ResultadoBusqueda[] = ((data ?? []) as FilaBusqueda[]).map((fila) => ({
    paquete: {
      id: fila.id,
      nombre: fila.nombre,
      vertical: fila.vertical,
      escalon: fila.escalon,
      descripcion: fila.descripcion,
      precioDesde: fila.precio_desde === null ? null : Number(fila.precio_desde),
      precioHasta: fila.precio_hasta === null ? null : Number(fila.precio_hasta),
      moneda: "USD",
      disponible: fila.disponible,
    },
    similitud: fila.similitud,
  }));

  const relevantes = filtrarPorUmbral(candidatos);
  const priorizados = priorizarResultados(relevantes, detectarVerticalMencionada(consulta.texto));
  const resultado = formatearResultadosBusqueda(priorizados);

  return Response.json(resultado);
});
