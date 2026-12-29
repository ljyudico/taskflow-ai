/**
 * Guardarraíl (reto S6): toda migración nueva en supabase/migrations/ que crea
 * una tabla debe habilitar RLS sobre ella en el mismo archivo
 * (lib/guardarrailes/rls-obligatorio.ts). Solo mira archivos *nuevos* del PR
 * (git diff --diff-filter=A): no reabre migraciones ya aplicadas en main.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { auditarMigracion } from "../../lib/guardarrailes/rls-obligatorio.ts";

function ejecutarGit(args: string[]): string {
  return execFileSync("git", args, { encoding: "utf8" });
}

function main(): void {
  const base = process.env.GUARDARRAIL_BASE ?? "origin/main";
  const head = process.env.GUARDARRAIL_HEAD ?? "HEAD";

  const salida = ejecutarGit(["diff", "--diff-filter=A", "--name-only", "-z", `${base}...${head}`, "--", "supabase/migrations/*.sql"]);
  const archivosNuevos = salida.length > 0 ? [...new Set(salida.split("\0").filter(Boolean))] : [];

  let huboViolacion = false;

  for (const archivo of archivosNuevos) {
    const contenido = readFileSync(archivo, "utf8");
    const resultado = auditarMigracion(contenido);

    if (!resultado.ok) {
      huboViolacion = true;
      for (const tabla of resultado.tablasSinRls) {
        console.log(
          `::error file=${archivo},line=1::La tabla "${tabla}" se crea sin habilitar RLS (alter table ... enable row level security) en esta misma migración.`,
        );
      }
    }
  }

  if (huboViolacion) {
    process.exit(1);
  }

  console.log(`Guardarraíl rls-obligatorio: ${archivosNuevos.length} migración(es) nueva(s) revisada(s), sin violaciones.`);
}

main();
