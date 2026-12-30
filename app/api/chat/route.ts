import { NextResponse } from "next/server";
import { z } from "zod";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { Carrito, ItemCarrito } from "@/lib/carrito/carrito";
import type { ContextoAgente } from "@/lib/agente/contexto";
import { ejecutarBucleAgente } from "@/lib/agente/bucle-manual";
import { excedeLimite } from "@/lib/agente/limitador";
import { modeloDesdeEntorno } from "@/lib/ia/modelo";

const LONGITUD_MAXIMA = 300;
const ITEMS_CARRITO_MAXIMOS = 50; // tope de negocio (hallazgo MEDIUM de security-reviewer)

const PeticionChat = z.object({
  conversacionId: z.string().min(1).max(128),
  texto: z.string().trim().min(1).max(LONGITUD_MAXIMA),
  carrito: Carrito.extend({ items: z.array(ItemCarrito).max(ITEMS_CARRITO_MAXIMOS) }).default({ items: [] }),
});

/** Codifica el resultado del bucle como texto plano en pedazos, para una respuesta en streaming real (Regla 9). */
function flujoDesdeTexto(texto: string): ReadableStream<Uint8Array> {
  const codificador = new TextEncoder();
  const PEDAZO = 40;
  return new ReadableStream({
    start(controlador) {
      for (let i = 0; i < texto.length; i += PEDAZO) {
        controlador.enqueue(codificador.encode(texto.slice(i, i + PEDAZO)));
      }
      controlador.close();
    },
  });
}

/** Separado de POST para poder inyectar un modelo de pruebas guionado (sin red) en tests/agente/. */
export async function manejarChat(req: Request, modelo: BaseChatModel): Promise<Response> {
  let cuerpo: unknown;
  try {
    cuerpo = await req.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo debe ser JSON." }, { status: 400 });
  }

  const peticion = PeticionChat.safeParse(cuerpo);
  if (!peticion.success) {
    return NextResponse.json(
      { error: peticion.error.issues.map((i) => i.message).join("; ") },
      { status: 400 },
    );
  }

  if (excedeLimite(peticion.data.conversacionId)) {
    return NextResponse.json({ error: "Demasiadas solicitudes, esperá un momento." }, { status: 429 });
  }

  const contexto: ContextoAgente = {
    conversacionId: peticion.data.conversacionId,
    carrito: peticion.data.carrito,
  };
  const resultado = await ejecutarBucleAgente(peticion.data.texto, contexto, modelo);
  const texto = resultado.tipo === "respuesta" ? resultado.texto : resultado.mensaje;
  // El widget aplica estos efectos sobre su propio carrito (localStorage, H-02); el servidor
  // nunca lo escribe (Regla 4 de H-06) — van en un header, no en el cuerpo, para no mezclar
  // datos de control con el texto que se muestra en streaming.
  const efectos = resultado.tipo === "respuesta" ? resultado.efectos : [];

  return new Response(flujoDesdeTexto(texto), {
    headers: { "content-type": "text/plain; charset=utf-8", "x-efectos": JSON.stringify(efectos) },
  });
}

export async function POST(req: Request) {
  return manejarChat(req, await modeloDesdeEntorno());
}
