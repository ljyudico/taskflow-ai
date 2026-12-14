import { readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import path from "node:path";

export class RutaFueraDePublicError extends Error {
  constructor(carpeta: string) {
    super(`La ruta "${carpeta}" sale de la carpeta public/`);
    this.name = "RutaFueraDePublicError";
  }
}

export type TipoAsset = "imagen" | "fuente" | "documento" | "datos" | "otro";

export interface AssetListado {
  ruta: string;
  tipo: TipoAsset | "carpeta";
}

export interface ResultadoSitemap {
  fuente: "public/sitemap.xml" | "app/sitemap.ts" | null;
  contenido: string | null;
}

const EXTENSIONES_POR_TIPO: Record<string, TipoAsset> = {
  ".webp": "imagen",
  ".png": "imagen",
  ".jpg": "imagen",
  ".jpeg": "imagen",
  ".gif": "imagen",
  ".svg": "imagen",
  ".ico": "imagen",
  ".avif": "imagen",
  ".woff": "fuente",
  ".woff2": "fuente",
  ".ttf": "fuente",
  ".otf": "fuente",
  ".eot": "fuente",
  ".pdf": "documento",
  ".doc": "documento",
  ".docx": "documento",
  ".txt": "documento",
  ".md": "documento",
  ".json": "datos",
  ".csv": "datos",
  ".xml": "datos",
  ".yaml": "datos",
  ".yml": "datos",
};

function clasificarTipo(nombreArchivo: string): TipoAsset {
  const extension = path.extname(nombreArchivo).toLowerCase();
  return EXTENSIONES_POR_TIPO[extension] ?? "otro";
}

/**
 * true si `destino` (resuelto a su destino real, siguiendo symlinks) sigue dentro de
 * `base` (también resuelta). Única fuente de verdad para la defensa contra symlinks
 * que escapan de un directorio autorizado — usada tanto para carpetas (resolverDentroDePublic)
 * como para archivos individuales (resolverArchivoAutorizado).
 */
function estaDentroDe(base: string, destino: string): boolean {
  const baseReal = realpathSync(base);
  const destinoReal = existeRuta(destino) ? realpathSync(destino) : destino;
  const relativo = path.relative(baseReal, destinoReal);
  return !relativo.startsWith("..") && !path.isAbsolute(relativo);
}

// Riesgo residual conocido (hallazgo de revisión de seguridad): existe una ventana
// check-then-use entre esta validación y el readFileSync/readdirSync posterior — si algo
// reemplaza el archivo/symlink en ese intervalo exacto, la validación no lo detectaría.
// No se mitiga aquí: requiere abrir con el mismo file descriptor usado para resolver (no
// trivial multiplataforma con la API sync de node:fs) y el servidor es de uso local/dev,
// no expuesto a un atacante con escritura concurrente en el filesystem del host.

/**
 * Resuelve `carpeta` dentro de `<root>/public` y lanza RutaFueraDePublicError
 * si el resultado normalizado sale de esa carpeta.
 */
function resolverDentroDePublic(root: string, carpeta: string): string {
  const raizPublic = path.resolve(root, "public");
  const destino = path.resolve(raizPublic, carpeta);
  const relativo = path.relative(raizPublic, destino);
  if (relativo.startsWith("..") || path.isAbsolute(relativo)) {
    throw new RutaFueraDePublicError(carpeta);
  }
  // Defensa en profundidad: la comprobación anterior es léxica y no detecta un
  // symlink dentro de public/ que apunte fuera. Se resuelve el destino real y
  // se repite la misma comprobación contra la raíz real de public/.
  if (!estaDentroDe(raizPublic, destino)) {
    throw new RutaFueraDePublicError(carpeta);
  }
  return destino;
}

function existeRuta(ruta: string): boolean {
  try {
    statSync(ruta);
    return true;
  } catch {
    return false;
  }
}

export function listarAssets(root: string, carpeta: string, limite: number): AssetListado[] {
  const rutaAbsoluta = resolverDentroDePublic(root, carpeta);
  const raizPublic = path.resolve(root, "public");
  const entradas = readdirSync(rutaAbsoluta, { withFileTypes: true });
  const archivosYCarpetas = entradas.filter(
    (entrada) => entrada.isFile() || entrada.isDirectory(),
  );
  return archivosYCarpetas.slice(0, limite).map((entrada) => {
    const rutaAbsolutaEntrada = path.join(rutaAbsoluta, entrada.name);
    const rutaRelativa = path.relative(raizPublic, rutaAbsolutaEntrada).split(path.sep).join("/");
    const tipo = entrada.isDirectory() ? "carpeta" : clasificarTipo(entrada.name);
    return { ruta: rutaRelativa, tipo };
  });
}

export function leerSitemap(root: string): ResultadoSitemap {
  const rutaSitemapXml = resolverArchivoAutorizado(root, "public", "sitemap.xml");
  if (rutaSitemapXml) {
    return { fuente: "public/sitemap.xml", contenido: readFileSync(rutaSitemapXml, "utf-8") };
  }
  const rutaSitemapTs = resolverArchivoAutorizado(root, "app", "sitemap.ts");
  if (rutaSitemapTs) {
    return { fuente: "app/sitemap.ts", contenido: readFileSync(rutaSitemapTs, "utf-8") };
  }
  return { fuente: null, contenido: null };
}

function existeArchivo(ruta: string): boolean {
  try {
    return statSync(ruta).isFile();
  } catch {
    return false;
  }
}

/**
 * Confina el XML a public/ y la excepción de app/ al archivo sitemap.ts exacto.
 * Los directorios autorizados no pueden ser symlinks a otra ubicación.
 */
function resolverArchivoAutorizado(
  root: string,
  directorio: "public" | "app",
  nombreArchivo: string,
): string | null {
  const directorioBase = path.join(root, directorio);
  const destino = path.join(directorioBase, nombreArchivo);
  if (!existeArchivo(destino)) {
    return null;
  }
  try {
    const baseEsperada = path.join(realpathSync(root), directorio);
    if (realpathSync(directorioBase) !== baseEsperada) {
      return null;
    }
    const destinoReal = realpathSync(destino);
    const autorizado = directorio === "app"
      ? destinoReal === path.join(baseEsperada, nombreArchivo)
      : estaDentroDe(baseEsperada, destinoReal);
    if (!autorizado) {
      return null;
    }
    return destinoReal;
  } catch {
    return null;
  }
}

export function contarAssetsPorTipo(root: string): Record<TipoAsset, number> {
  const raizPublic = path.resolve(root, "public");
  const conteo: Record<TipoAsset, number> = {
    imagen: 0,
    fuente: 0,
    documento: 0,
    datos: 0,
    otro: 0,
  };
  recorrerArchivos(raizPublic, (nombreArchivo) => {
    conteo[clasificarTipo(nombreArchivo)] += 1;
  });
  return conteo;
}

function recorrerArchivos(directorio: string, alEncontrarArchivo: (nombre: string) => void): void {
  const entradas = readdirSync(directorio, { withFileTypes: true });
  for (const entrada of entradas) {
    if (entrada.isDirectory()) {
      recorrerArchivos(path.join(directorio, entrada.name), alEncontrarArchivo);
    } else if (entrada.isFile()) {
      alEncontrarArchivo(entrada.name);
    }
  }
}
