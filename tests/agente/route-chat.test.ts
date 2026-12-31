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
    expect(respuesta.headers.get("x-efectos")).toBe("[]");
  });

  it("cuando la herramienta agregar_al_carrito propone un efecto, va en el header x-efectos (Regla 4)", async () => {
    const paqueteId = "a1111111-1111-4111-8111-111111111101";
    const modelo = fakeModel()
      .respondWithTools([{ name: "agregar_al_carrito", args: { paqueteId, cantidad: 1 } }])
      .respond(new AIMessage("Listo."));

    const respuesta = await manejarChat(peticion({ conversacionId: "c1", texto: "agregalo" }), modelo);

    const efectos = JSON.parse(respuesta.headers.get("x-efectos") ?? "[]");
    expect(efectos).toEqual([{ tipo: "agregar_al_carrito", paqueteId, cantidad: 1 }]);
  });

  it("corta con 429 tras demasiadas solicitudes de la misma conversación (hallazgo HIGH de security-reviewer)", async () => {
    const conversacionId = crypto.randomUUID();
    const modelo = fakeModel();
    for (let i = 0; i < 10; i++) {
      modelo.respond(new AIMessage("ok"));
      await manejarChat(peticion({ conversacionId, texto: "hola" }), modelo);
    }

    modelo.respond(new AIMessage("ok"));
    const respuesta = await manejarChat(peticion({ conversacionId, texto: "hola" }), modelo);

    expect(respuesta.status).toBe(429);
  });
});
