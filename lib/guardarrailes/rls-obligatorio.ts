/** Reto S6: toda tabla creada en una migración nueva debe habilitar RLS en el mismo archivo. */

// Un identificador de Postgres: entrecomillado ("Pedidos", preserva mayúsculas) o
// simple (pedidos, sin comillas), con partes separadas por punto (esquema.tabla).
// Sin esto, "create table \"Pedidos\"" no matcheaba nada: la tabla no se registraba
// como creada y el guardarraíl pasaba en silencio aunque le faltara RLS.
const PARTE = `(?:"[^"]+"|[a-z_][a-z0-9_]*)`;
const IDENTIFICADOR = `${PARTE}(?:\\.${PARTE})*`;

const RE_CREATE_TABLE = new RegExp(`create\\s+table\\s+(?:if\\s+not\\s+exists\\s+)?(${IDENTIFICADOR})`, "gi");
// "alter table ONLY esquema.tabla enable ..." es un modismo común (típico de pg_dump);
// sin el "only" opcional, "only" se leía como si fuera el nombre de la tabla y la
// tabla real nunca quedaba registrada como protegida (/code-review, hallazgo important).
const RE_ENABLE_RLS = new RegExp(`alter\\s+table\\s+(?:only\\s+)?(${IDENTIFICADOR})\\s+enable\\s+row\\s+level\\s+security`, "gi");

export type ResultadoAuditoriaMigracion = {
  ok: boolean;
  tablasSinRls: string[];
};

// Los identificadores sin comillas de Postgres no distinguen mayúsculas (se pliegan
// a minúsculas); los entrecomillados sí son sensibles a mayúsculas y se dejan tal cual.
function normalizarIdentificador(identificador: string): string {
  return identificador
    .split(".")
    .map((parte) => (parte.startsWith('"') ? parte : parte.toLowerCase()))
    .join(".");
}

function extraerTablas(sql: string, patron: RegExp): Set<string> {
  const tablas = new Set<string>();
  for (const coincidencia of sql.matchAll(patron)) {
    const tabla = coincidencia[1];
    if (tabla) tablas.add(normalizarIdentificador(tabla));
  }
  return tablas;
}

// Sin esto, un "create table" comentado (-- ... o /* ... */, ej. una migración vieja
// dejada como referencia) se contaba como tabla creada de verdad: falso positivo que
// exige RLS para una tabla que ni siquiera se crea (/code-review, hallazgo nit).
function quitarComentariosSql(sql: string): string {
  return sql.replace(/--[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
}

export function auditarMigracion(contenidoSql: string): ResultadoAuditoriaMigracion {
  const sql = quitarComentariosSql(contenidoSql);
  const creadas = extraerTablas(sql, RE_CREATE_TABLE);
  const conRls = extraerTablas(sql, RE_ENABLE_RLS);

  const tablasSinRls = [...creadas].filter((tabla) => !conRls.has(tabla)).sort();

  return { ok: tablasSinRls.length === 0, tablasSinRls };
}
