import { describe, expect, it } from "vitest";
import { excedeLimite } from "@/lib/agente/limitador";

describe("excedeLimite (hallazgo HIGH de security-reviewer: /api/chat sin rate limiting)", () => {
  it("permite hasta 10 peticiones por minuto para la misma clave", () => {
    const clave = crypto.randomUUID();
    const ahora = Date.now();

    for (let i = 0; i < 10; i++) {
      expect(excedeLimite(clave, ahora + i)).toBe(false);
    }
  });

  it("la número 11 dentro del minuto excede el límite", () => {
    const clave = crypto.randomUUID();
    const ahora = Date.now();

    for (let i = 0; i < 10; i++) excedeLimite(clave, ahora + i);

    expect(excedeLimite(clave, ahora + 10)).toBe(true);
  });

  it("una petición un minuto después ya no cuenta las anteriores", () => {
    const clave = crypto.randomUUID();
    const ahora = Date.now();
    for (let i = 0; i < 10; i++) excedeLimite(clave, ahora + i);

    expect(excedeLimite(clave, ahora + 61_000)).toBe(false);
  });

  it("claves distintas no comparten el límite", () => {
    const a = crypto.randomUUID();
    const b = crypto.randomUUID();
    const ahora = Date.now();
    for (let i = 0; i < 10; i++) excedeLimite(a, ahora + i);

    expect(excedeLimite(b, ahora)).toBe(false);
  });
});
