import { readFileSync } from "node:fs";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { mensajeSiguientePaso } from "@/lib/supervisor/escalacion";
import { cargarCatalogo } from "./catalogo";
import { validar } from "./validador";

const RUTA_REGLAS = new URL("reglas.md", import.meta.url);

export type RespuestaAsesor =
  | { tipo: "respuesta"; texto: string }
  | { tipo: "escalado"; mensaje: string; motivo: string };

function construirSistema(): string {
  const catalogo = cargarCatalogo();
  const reglas = readFileSync(RUTA_REGLAS, "utf8");
  return [
    "Eres el asesor de ventas de TaskFlow AI. Responde solo con datos del catálogo que recibes.",
    "Reglas de negocio:",
    reglas,
    "Catálogo (JSON):",
    JSON.stringify(catalogo),
  ].join("\n\n");
}

type TurnoReintento = { respuestaAnterior: string; mensajeControlInterno: string };

// El turno de reintento intercala la respuesta anterior como "assistant" entre los dos
// mensajes de "user": sin eso, quedaban dos "user" seguidos sin "assistant" en medio,
// lo que algunos proveedores (ej. Gemini) rechazan por exigir alternancia estricta
// user/assistant (/code-review, nit). De paso, el modelo ve su propia respuesta previa
// como contexto real, en vez de solo una instrucción suelta.
async function preguntarAlModelo(modelo: BaseChatModel, sistema: string, pregunta: string, reintento?: TurnoReintento): Promise<string> {
  const mensajes: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
    { role: "system", content: sistema },
    { role: "user", content: pregunta },
  ];
  if (reintento) {
    mensajes.push({ role: "assistant", content: reintento.respuestaAnterior });
    mensajes.push({ role: "user", content: reintento.mensajeControlInterno });
  }
  const respuesta = await modelo.invoke(mensajes);
  return String(respuesta.content);
}

/** Orquesta al asesor: pregunta, valida (V1-V4), reintenta una vez con [Control interno], o escala (asesor/reglas.md). */
export async function responderAsesor(modelo: BaseChatModel, pregunta: string): Promise<RespuestaAsesor> {
  const catalogo = cargarCatalogo();
  const sistema = construirSistema();

  const primerTexto = await preguntarAlModelo(modelo, sistema, pregunta);
  const primerResultado = validar(primerTexto, catalogo);
  if (primerResultado.ok) {
    return { tipo: "respuesta", texto: primerTexto };
  }

  const mensajeControlInterno = `[Control interno]: tu respuesta anterior violó la regla ${primerResultado.regla} (${primerResultado.motivo}). Corrígela usando solo datos del catálogo que recibiste.`;
  const segundoTexto = await preguntarAlModelo(modelo, sistema, pregunta, { respuestaAnterior: primerTexto, mensajeControlInterno });
  const segundoResultado = validar(segundoTexto, catalogo);
  if (segundoResultado.ok) {
    return { tipo: "respuesta", texto: segundoTexto };
  }

  return {
    tipo: "escalado",
    mensaje: mensajeSiguientePaso({ asignado: false }),
    motivo: `Dos respuestas seguidas violaron reglas (${primerResultado.regla} y ${segundoResultado.regla}).`,
  };
}
