import { describe, expect, it } from "vitest";
import { auditarCommit } from "../../lib/guardarrailes/specs-commit-propio";

describe("auditarCommit", () => {
  it("no viola si el commit solo toca archivos de specs", () => {
    const resultado = auditarCommit(["specs/H-13.md", "specs/_plantilla-spec.md"]);

    expect(resultado.ok).toBe(true);
    expect(resultado.violaciones).toEqual([]);
  });

  it("no viola si el commit no toca ninguna spec", () => {
    const resultado = auditarCommit(["lib/catalogo/paquete.ts", "tests/catalogo/paquete.test.ts"]);

    expect(resultado.ok).toBe(true);
  });

  it("viola si el commit mezcla una spec con código de lib/", () => {
    const resultado = auditarCommit(["specs/H-13.md", "lib/catalogo/paquete.ts"]);

    expect(resultado.ok).toBe(false);
    expect(resultado.violaciones).toEqual(["specs/H-13.md"]);
  });

  it("viola si el commit mezcla una spec con una prueba", () => {
    const resultado = auditarCommit(["specs/H-13.md", "tests/catalogo/paquete.test.ts"]);

    expect(resultado.ok).toBe(false);
  });

  it("reporta cada spec mezclada cuando hay varias en el mismo commit", () => {
    const resultado = auditarCommit(["specs/H-13.md", "specs/H-14.md", "app/catalogo/pagina.tsx"]);

    expect(resultado.violaciones).toEqual(["specs/H-13.md", "specs/H-14.md"]);
  });

  it("no viola con una lista vacía de archivos", () => {
    const resultado = auditarCommit([]);

    expect(resultado.ok).toBe(true);
  });
});
