// H-05 · Backfill manual de embeddings para public.paquetes (ver specs/H-05.md).
// No hay trigger automático: se invoca a mano (`supabase functions invoke generar-embeddings`)
// después de cargar o cambiar paquetes. Recalcular en cada cambio queda fuera de alcance
// de H-05 ("Fuera de alcance": recalcular embeddings cuando un paquete cambia).
//
// Usa el cliente de servicio (SUPABASE_SERVICE_ROLE_KEY, inyectado automáticamente por el
// runtime de Edge Functions) porque necesita escribir la columna embedding, que no es
// editable por anon/authenticated (public.paquetes solo tiene política de lectura).
//
// Autorización (security-reviewer, HIGH): sin este chequeo, cualquiera con la anon key
// pública (la misma que usa el frontend) podría invocar este backfill repetidamente y
// generar costo de inferencia + escrituras en bucle con el cliente de servicio. BACKFILL_SECRET
// es un secreto propio de esta función (`supabase secrets set BACKFILL_SECRET=...`), nunca la
// anon/service role key, que ya son públicas o muy privilegiadas respectivamente.
import { createClient } from "npm:@supabase/supabase-js@2";

const TAMANO_LOTE = 20;

declare const Supabase: {
  ai: { Session: new (modelo: string) => { run(texto: string, opciones?: Record<string, unknown>): Promise<number[]> } };
};

type PaqueteSinEmbedding = { id: string; nombre: string; descripcion: string };

Deno.serve(async (req) => {
  const secretoEsperado = Deno.env.get("BACKFILL_SECRET");
  const secretoRecibido = req.headers.get("x-backfill-secret");
  if (!secretoEsperado || secretoRecibido !== secretoEsperado) {
    return Response.json({ error: "No autorizado." }, { status: 401 });
  }

  const cliente = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const modelo = new Supabase.ai.Session("gte-small");

  let totalProcesados = 0;

  for (;;) {
    const { data, error } = await cliente
      .from("paquetes")
      .select("id, nombre, descripcion")
      .is("embedding", null)
      .limit(TAMANO_LOTE);

    if (error) {
      console.error(`No se pudo leer paquetes sin embedding: ${error.message}`);
      return Response.json({ error: "No se pudo leer paquetes sin embedding." }, { status: 500 });
    }

    const lote = (data ?? []) as PaqueteSinEmbedding[];
    if (lote.length === 0) break;

    for (const paquete of lote) {
      const texto = `${paquete.nombre}. ${paquete.descripcion}`;
      const embedding = await modelo.run(texto, { mean_pool: true, normalize: true });

      const { error: errorUpdate } = await cliente.from("paquetes").update({ embedding }).eq("id", paquete.id);
      if (errorUpdate) {
        console.error(`No se pudo guardar el embedding de ${paquete.id}: ${errorUpdate.message}`);
        return Response.json({ error: "No se pudo guardar un embedding." }, { status: 500 });
      }
      totalProcesados += 1;
    }
  }

  return Response.json({ procesados: totalProcesados });
});
