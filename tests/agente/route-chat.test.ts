import { describe, expect, it } from "vitest";
import { AIMessage } from "@langchain/core/messages";
import { fakeModel } from "@langchain/core/testing";
import { manejarChat } from "@/app/api/chat/route";

function peticion(body: unknown): Request {
  return new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/chat (C8)", () => {
  it("sin conversacionId, responde 400 sin invocar el modelo", async () => {
    const modelo = fakeModel();

    const respuesta = await manejarChat(peticion({ texto: "hola" }), modelo);

    expect(respuesta.status).toBe(400);
    expect(modelo.callCount).toBe(0);
  });

  it("con texto vacío, responde 400 sin invocar el modelo", async () => {
    const modelo = fakeModel();

    const respuesta = await manejarChat(peticion({ conversacionId: "c1", texto: "" }), modelo);

    expect(respuesta.status).toBe(400);
    expect(modelo.callCount).toBe(0);
  });

  it("con texto de más de 300 caracteres, responde 400 sin invocar el modelo", async () => {
    const modelo = fakeModel();

    const respuesta = await manejarChat(peticion({ conversacionId: "c1", texto: "a".repeat(301) }), modelo);

    expect(respuesta.status).toBe(400);
    expect(modelo.callCount).toBe(0);
  });

  it("con un body válido, responde 200 en streaming con el texto del modelo", async () => {
    const modelo = fakeModel().respond(new AIMessage("Hola, ¿en qué te puedo ayudar?"));

    const respuesta = await manejarChat(peticion({ conversacionId: "c1", texto: "hola" }), modelo);

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).not.toBeNull();
    const texto = await respuesta.text();
    expect(texto).toBe("Hola, ¿en qué te puedo ayudar?");
  });
});
