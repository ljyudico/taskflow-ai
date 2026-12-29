/**
 * Guardarraíl de CI: recorre los commits de la rama/PR contra una base y falla
 * si alguno mezcla una spec de specs/ con código o pruebas (lib/guardarrailes/specs-commit-propio.ts).
 * Emite ::error file=...,line=...:: por cada violación para que GitHub las muestre inline.
 */
import { execFileSync } from "node:child_process";
import { auditarCommit } from "../../lib/guardarrailes/specs-commit-propio.ts";

function ejecutarGit(args: string[]): string {
  return execFileSync("git", args, { encoding: "utf8" });
}

function obtenerCommits(base: string, head: string): string[] {
  const salida = ejecutarGit(["log", "--format=%H", `${base}..${head}`]).trim();
  return salida.length > 0 ? salida.split("\n") : [];
}

// --cc: para un merge commit, diff-tree sin esta bandera devuelve vacío (el merge
// nunca se audita: bypass total). --cc muestra solo el contenido que NO se explica
// por ningún padre por sí solo (ej. una resolución manual que combina spec + código
// directamente en el merge) — a diferencia de -m, que mostraría el diff completo
// de la rama contra cada padre y marcaría como "violación" cualquier merge sano de
// una rama con varios commits. -z: separa rutas por NUL en vez de \n, para que un
// nombre de archivo no-ASCII (ej. "plan-ño.md") no llegue citado/escapado entre
// comillas por el "quoting" por defecto de git y se cuele fuera del regex.
function obtenerArchivosDelCommit(sha: string): string[] {
  const salida = ejecutarGit(["diff-tree", "--no-commit-id", "--name-only", "-r", "--cc", "-z", sha]);
  return salida.length > 0 ? [...new Set(salida.split("\0").filter(Boolean))] : [];
}

function main(): void {
  const base = process.env.GUARDARRAIL_BASE ?? "origin/main";
  const head = process.env.GUARDARRAIL_HEAD ?? "HEAD";

  const commits = obtenerCommits(base, head);
  let huboViolacion = false;

  for (const sha of commits) {
    const archivos = obtenerArchivosDelCommit(sha);
    const resultado = auditarCommit(archivos);

    if (!resultado.ok) {
      huboViolacion = true;
      for (const spec of resultado.violaciones) {
        console.log(
          `::error file=${spec},line=1::El commit ${sha.slice(0, 7)} modifica esta spec junto con código o pruebas. Cada spec debe tener su propio commit (CLAUDE.md: "spec → pruebas → código").`,
        );
      }
    }
  }

  if (huboViolacion) {
    process.exit(1);
  }

  console.log(`Guardarraíl specs-commit-propio: ${commits.length} commit(s) revisados, sin violaciones.`);
}

main();
