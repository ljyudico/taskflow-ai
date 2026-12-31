import "server-only";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenAI } from "@langchain/openai";
import { parsearModelo, type ConfigModelo } from "./config-modelo";

const OPENROUTER_URL = "https://openrouter.ai/api/v1";

// Antes se usaba initChatModel (langchain), que resuelve el paquete del proveedor con un
// import() dinámico basado en una clave de objeto. Turbopack no puede seguir ese import
// ("Cannot find module as expression is too dynamic") y rompe en dev. Se importa cada
// clase directo para que el bundler la vea como una dependencia estática normal.
export async function crearModeloChat(config: ConfigModelo) {
  switch (config.proveedor) {
    case "google-genai":
      return new ChatGoogleGenerativeAI({ model: config.modelo, apiKey: config.apiKey, temperature: 0 });
    case "openrouter":
      // OpenRouter expone una API compatible con OpenAI: mismo paquete, otra URL base.
      return new ChatOpenAI({
        model: config.modelo,
        apiKey: config.apiKey,
        temperature: 0,
        configuration: { baseURL: OPENROUTER_URL },
      });
    case "falso":
      throw new Error("El modelo falso solo existe en las pruebas: inyecta uno con fakeModel()");
  }
}

/** Modelo principal según MODELO_CHAT. */
export function modeloDesdeEntorno(env: Record<string, string | undefined> = process.env) {
  return crearModeloChat(parsearModelo(env.MODELO_CHAT ?? "google-genai:gemini-3.5-flash-lite", env));
}
