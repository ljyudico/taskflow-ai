/** Guardarraíl: ninguna spec de specs/ se modifica en el mismo commit que código o pruebas. */

const RUTA_SPEC = /^specs\//;

export type ResultadoAuditoria = {
  ok: boolean;
  violaciones: string[];
};

export function auditarCommit(archivosModificados: string[]): ResultadoAuditoria {
  const specs = archivosModificados.filter((archivo) => RUTA_SPEC.test(archivo));
  const noSpecs = archivosModificados.filter((archivo) => !RUTA_SPEC.test(archivo));

  if (specs.length === 0 || noSpecs.length === 0) {
    return { ok: true, violaciones: [] };
  }

  return { ok: false, violaciones: specs };
}
