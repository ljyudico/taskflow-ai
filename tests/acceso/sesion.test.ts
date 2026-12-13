import { describe, expect, it } from "vitest";
import { validarCredenciales, puedeAdministrar } from "@/lib/acceso/sesion";
import { CredencialesInvalidasError } from "@/lib/acceso/errores";

describe("validarCredenciales", () => {
  it("acepta un email y una contraseña con formato válido (C3)", () => {
    const datos = validarCredenciales({ email: "ana@ejemplo.test", password: "contrasena-segura" });

    expect(datos).toEqual({ email: "ana@ejemplo.test", password: "contrasena-segura" });
  });

  it("rechaza un email con formato inválido (C3)", () => {
    expect(() => validarCredenciales({ email: "no-es-email", password: "contrasena-segura" })).toThrow(
      CredencialesInvalidasError,
    );
  });

  it("rechaza una contraseña vacía (C3)", () => {
    expect(() => validarCredenciales({ email: "ana@ejemplo.test", password: "" })).toThrow(
      CredencialesInvalidasError,
    );
  });

  it("rechaza una contraseña más corta que el mínimo (C3)", () => {
    expect(() => validarCredenciales({ email: "ana@ejemplo.test", password: "corta" })).toThrow(
      CredencialesInvalidasError,
    );
  });

  it("rechaza cuando falta el campo email por completo (C3)", () => {
    expect(() => validarCredenciales({ password: "contrasena-segura" })).toThrow(CredencialesInvalidasError);
  });

  it("el mensaje de error no incluye la contraseña recibida (Regla 4)", () => {
    try {
      validarCredenciales({ email: "no-es-email", password: "secreta-no-debe-aparecer" });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(CredencialesInvalidasError);
      expect((error as Error).message).not.toContain("secreta-no-debe-aparecer");
    }
  });
});

describe("puedeAdministrar", () => {
  it("devuelve true para 'duena' (C4)", () => {
    expect(puedeAdministrar("duena")).toBe(true);
  });

  it("devuelve true para 'admin' (C4)", () => {
    expect(puedeAdministrar("admin")).toBe(true);
  });

  it("devuelve false para 'vendedor' (C4)", () => {
    expect(puedeAdministrar("vendedor")).toBe(false);
  });

  it("devuelve false para 'cliente' (C4)", () => {
    expect(puedeAdministrar("cliente")).toBe(false);
  });
});
