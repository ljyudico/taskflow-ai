/**
 * Casos para medir el guardarraíl specs-commit-propio con vs. sin harness.
 * Los primeros 5 son commits reales de este repo (ver `git log --oneline`);
 * el resto son casos sintéticos para cubrir bordes (specs múltiples, archivos
 * en docs/, listas vacías).
 */

export type CasoHarness = {
  descripcion: string;
  archivos: string[];
  esperado: "viola" | "no_viola";
};

export const CASOS_HARNESS: CasoHarness[] = [
  {
    descripcion: "commit real 56a6031: specs H-01/H-02/H-03/H-07 + código del carrito en el mismo commit",
    archivos: ["specs/H-01.md", "specs/H-02.md", "lib/carrito/carrito.ts", "tests/carrito/carrito.test.ts"],
    esperado: "viola",
  },
  {
    descripcion: "commit real 5a6a28b: H-01/H-02 + lib + tests en un solo commit",
    archivos: ["specs/H-01.md", "specs/H-02.md", "lib/catalogo/paquete.ts", "tests/catalogo/paquete.test.ts"],
    esperado: "viola",
  },
  {
    descripcion: "commit real 421f2ff: H-04 + lib/acceso en un solo commit",
    archivos: ["specs/H-04.md", "lib/acceso/roles.ts"],
    esperado: "viola",
  },
  {
    descripcion: "commit real ccfc8b3: elimina una spec huérfana, sin tocar código",
    archivos: ["specs/H-14.md"],
    esperado: "no_viola",
  },
  {
    descripcion: "commit real db47a52: solo package.json/package-lock, sin specs",
    archivos: ["package.json", "package-lock.json"],
    esperado: "no_viola",
  },
  {
    descripcion: "sintético: dos specs nuevas en el mismo commit, sin código (válido)",
    archivos: ["specs/H-13.md", "specs/H-14.md"],
    esperado: "no_viola",
  },
  {
    descripcion: "sintético: una spec junto con docs/backlog.md (no es código, pero tampoco es su propio commit)",
    archivos: ["specs/H-13.md", "docs/backlog.md"],
    esperado: "viola",
  },
  {
    descripcion: "sintético: spec + componente de UI",
    archivos: ["specs/H-13.md", "components/ui/boton.tsx"],
    esperado: "viola",
  },
  {
    descripcion: "sintético: solo pruebas, sin specs ni libs",
    archivos: ["tests/busqueda/catalogo-semantico.test.ts"],
    esperado: "no_viola",
  },
  {
    descripcion: "sintético: commit vacío (merge sin cambios de archivos)",
    archivos: [],
    esperado: "no_viola",
  },
  {
    descripcion: "sintético: spec + migración de Supabase",
    archivos: ["specs/H-07.md", "supabase/migrations/20270101000000_ordenes.sql"],
    esperado: "viola",
  },
];
