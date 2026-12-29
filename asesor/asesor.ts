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

async function preguntarAlModelo(modelo: BaseChatModel, sistema: string, pregunta: string, mensajeControlInterno?: string): Promise<string> {
  const mensajes: Array<{ role: "system" | "user"; content: string }> = [
    { role: "system", content: sistema },
    { role: "user", content: pregunta },
  ];
  if (mensajeControlInterno) {
    mensajes.push({ role: "user", content: mensajeControlInterno });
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
  const segundoTexto = await preguntarAlModelo(modelo, sistema, pregunta, mensajeControlInterno);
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
