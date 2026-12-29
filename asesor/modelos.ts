import { FakeListChatModel } from "@langchain/core/utils/testing";
import { crearModeloChat } from "@/lib/ia/modelo";
import { parsearModelo } from "@/lib/ia/config-modelo";

/**
 * Modelo de pruebas guionado (sin red, sin claves): devuelve `respuestas` en orden,
 * una por cada llamada a `invoke`. Usa FakeListChatModel de @langchain/core, no una
 * implementación propia — es exactamente lo que MODELO_CHAT=falso:guionado representa.
 */
export function modeloGuionado(respuestas: string[]): FakeListChatModel {
  return new FakeListChatModel({ responses: respuestas });
}

/** Modelo real del asesor, según MODELO_CHAT (mismo mecanismo que el producto, lib/ia/modelo.ts). */
export function modeloGemini(env: Record<string, string | undefined> = process.env) {
  return crearModeloChat(parsearModelo(env.MODELO_CHAT ?? "google-genai:gemini-3.5-flash-lite", env));
}
