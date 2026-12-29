/** Reto S6: toda tabla creada en una migración nueva debe habilitar RLS en el mismo archivo. */

const RE_CREATE_TABLE = /create\s+table\s+(?:if\s+not\s+exists\s+)?([a-z0-9_.]+)/gi;
const RE_ENABLE_RLS = /alter\s+table\s+([a-z0-9_.]+)\s+enable\s+row\s+level\s+security/gi;

export type ResultadoAuditoriaMigracion = {
  ok: boolean;
  tablasSinRls: string[];
};

function extraerTablas(sql: string, patron: RegExp): Set<string> {
  const tablas = new Set<string>();
  for (const coincidencia of sql.matchAll(patron)) {
    const tabla = coincidencia[1];
    if (tabla) tablas.add(tabla.toLowerCase());
  }
  return tablas;
}

export function auditarMigracion(contenidoSql: string): ResultadoAuditoriaMigracion {
  const creadas = extraerTablas(contenidoSql, RE_CREATE_TABLE);
  const conRls = extraerTablas(contenidoSql, RE_ENABLE_RLS);

  const tablasSinRls = [...creadas].filter((tabla) => !conRls.has(tabla)).sort();

  return { ok: tablasSinRls.length === 0, tablasSinRls };
}
