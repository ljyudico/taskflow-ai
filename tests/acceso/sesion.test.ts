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

  it("el mensaje de error no incluye el email recibido (Regla 4, misma fuga que con la contraseña)", () => {
    try {
      validarCredenciales({ email: "correo-filtrado@ejemplo.test", password: "" });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(CredencialesInvalidasError);
      expect((error as Error).message).not.toContain("correo-filtrado@ejemplo.test");
    }
  });

  it("rechaza una contraseña de 7 caracteres, justo debajo del mínimo (boundary)", () => {
    expect(() => validarCredenciales({ email: "ana@ejemplo.test", password: "1234567" })).toThrow(
      CredencialesInvalidasError,
    );
  });

  it("acepta una contraseña de exactamente 8 caracteres, el mínimo permitido (boundary)", () => {
    const datos = validarCredenciales({ email: "ana@ejemplo.test", password: "12345678" });

    expect(datos.password).toBe("12345678");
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
