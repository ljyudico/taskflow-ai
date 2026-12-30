import { HumanMessage, ToolMessage, type BaseMessage } from "@langchain/core/messages";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import type { StructuredTool } from "@langchain/core/tools";
import type { ContextoAgente } from "@/lib/agente/contexto";
import { respuestaFundamentada } from "@/lib/agente/verificar";
import {
  crearHerramientaBuscarProductos,
  crearHerramientaVerProducto,
  crearHerramientaVerCarrito,
  crearHerramientaAgregarAlCarrito,
  crearHerramientaEstadoPedido,
} from "@/lib/asistente/herramientas";

/** Máximo de iteraciones modelo↔herramienta (Regla 7 de H-06): nunca un bucle infinito. */
export const TOPE_ITERACIONES = 4;

export type EfectoHerramienta = { tipo: "agregar_al_carrito"; paqueteId: string; cantidad: number };

export type ResultadoBucle =
  | { tipo: "respuesta"; texto: string; efectos: EfectoHerramienta[] }
  | { tipo: "tope_alcanzado"; mensaje: string };

const MENSAJE_TOPE_ALCANZADO = "No pude completar tu solicitud. Probá reformular tu pregunta.";
const MENSAJE_SIN_FUNDAMENTO = "No pude confirmar esa respuesta con datos reales del catálogo. Probá de nuevo.";

function textoDe(mensaje: { content: unknown }): string {
  return typeof mensaje.content === "string" ? mensaje.content : JSON.stringify(mensaje.content);
}

/** Grafo manual de 2 pasos (modelo → herramientas → modelo) con tope de iteraciones. */
export async function ejecutarBucleAgente(
  mensaje: string,
  contexto: ContextoAgente,
  modelo: BaseChatModel,
): Promise<ResultadoBucle> {
  const herramientas: StructuredTool[] = [
    crearHerramientaBuscarProductos(contexto),
    crearHerramientaVerProducto(contexto),
    crearHerramientaVerCarrito(contexto),
    crearHerramientaAgregarAlCarrito(contexto),
    crearHerramientaEstadoPedido(contexto),
  ];
  if (!modelo.bindTools) {
    throw new Error("El modelo configurado no soporta herramientas (bindTools)");
  }
  const modeloConHerramientas = modelo.bindTools(herramientas);
  const mensajes: BaseMessage[] = [new HumanMessage(mensaje)];
  const resultadosHerramientas: unknown[] = [];
  const efectos: EfectoHerramienta[] = [];

  for (let iteracion = 0; iteracion < TOPE_ITERACIONES; iteracion++) {
    const respuesta = await modeloConHerramientas.invoke(mensajes);
    mensajes.push(respuesta);

    if (!respuesta.tool_calls || respuesta.tool_calls.length === 0) {
      const texto = textoDe(respuesta);
      if (!respuestaFundamentada(texto, resultadosHerramientas)) {
        return { tipo: "tope_alcanzado", mensaje: MENSAJE_SIN_FUNDAMENTO };
      }
      return { tipo: "respuesta", texto, efectos };
    }

    for (const llamada of respuesta.tool_calls) {
      const herramienta = herramientas.find((h) => h.name === llamada.name);
      // Herramienta desconocida (el modelo alucinó un nombre): nunca se deja sin respuesta (Regla 3).
      const salida = herramienta
        ? ((await herramienta.invoke(llamada.args)) as string)
        : JSON.stringify({ ok: false, error: `No existe la herramienta "${llamada.name}"` });
      const resultado = JSON.parse(salida) as { ok: boolean; data?: unknown };
      resultadosHerramientas.push(resultado);
      if (resultado.ok && esEfectoAgregarAlCarrito(resultado.data)) {
        efectos.push({ tipo: "agregar_al_carrito", paqueteId: resultado.data.paqueteId, cantidad: resultado.data.cantidad });
      }
      mensajes.push(new ToolMessage({ content: salida, tool_call_id: llamada.id ?? "" }));
    }
  }
  return { tipo: "tope_alcanzado", mensaje: MENSAJE_TOPE_ALCANZADO };
}

function esEfectoAgregarAlCarrito(
  data: unknown,
): data is { efecto: "agregar_al_carrito"; paqueteId: string; cantidad: number } {
  return typeof data === "object" && data !== null && (data as { efecto?: unknown }).efecto === "agregar_al_carrito";
}
