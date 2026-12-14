import { describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  RutaFueraDePublicError,
  contarAssetsPorTipo,
  leerSitemap,
  listarAssets,
} from "../src/assets.js";

const FIXTURE_ROOT = path.join(import.meta.dirname, "fixtures");
const ROOT_CON_SITEMAP_XML = FIXTURE_ROOT;
const ROOT_SIN_SITEMAP_XML = path.join(FIXTURE_ROOT, "sin-sitemap-xml");
const ROOT_SIN_NINGUN_SITEMAP = path.join(FIXTURE_ROOT, "sin-ningun-sitemap");

describe("listarAssets", () => {
  it("lista los archivos de una subcarpeta de public/", () => {
    const resultado = listarAssets(ROOT_CON_SITEMAP_XML, "imagenes", 10);
    expect(resultado).toEqual([{ ruta: "imagenes/foto.webp", tipo: "imagen" }]);
  });

  it("respeta el límite de resultados", () => {
    const resultado = listarAssets(ROOT_CON_SITEMAP_XML, ".", 2);
    expect(resultado).toHaveLength(2);
  });

  it("incluye las subcarpetas en el resultado, con tipo 'carpeta'", () => {
    const resultado = listarAssets(ROOT_CON_SITEMAP_XML, ".", 20);
    const carpetas = resultado.filter((entrada) => entrada.tipo === "carpeta").map((e) => e.ruta);
    expect(carpetas.sort()).toEqual(["datos", "documentos", "fuentes", "imagenes"]);
  });

  it("rechaza una carpeta que intenta salir de public/", () => {
    expect(() => listarAssets(ROOT_CON_SITEMAP_XML, "../app", 10)).toThrow(
      RutaFueraDePublicError,
    );
  });

  it("rechaza una carpeta con .. aunque esté en medio de la ruta", () => {
    expect(() => listarAssets(ROOT_CON_SITEMAP_XML, "imagenes/../../app", 10)).toThrow(
      RutaFueraDePublicError,
    );
  });

  it("rechaza un symlink dentro de public/ que apunta fuera", (context) => {
    const raiz = mkdtempSync(path.join(os.tmpdir(), "taskflow-assets-symlink-"));
    const fuera = path.join(raiz, "fuera");
    const publicDir = path.join(raiz, "proyecto", "public");
    try {
      mkdirSync(fuera, { recursive: true });
      mkdirSync(publicDir, { recursive: true });
      symlinkSync(fuera, path.join(publicDir, "enlace"), "junction");
    } catch {
      // Crear symlinks puede requerir privilegios elevados en Windows; si el entorno no lo
      // permite, se omite explícitamente (no en silencio) para que quede visible en el reporte.
      rmSync(raiz, { recursive: true, force: true });
      context.skip();
      return;
    }
    expect(() => listarAssets(path.join(raiz, "proyecto"), "enlace", 10)).toThrow(
      RutaFueraDePublicError,
    );
    rmSync(raiz, { recursive: true, force: true });
  });
});

describe("leerSitemap", () => {
  it("devuelve public/sitemap.xml cuando existe", () => {
    const resultado = leerSitemap(ROOT_CON_SITEMAP_XML);
    expect(resultado.fuente).toBe("public/sitemap.xml");
    expect(resultado.contenido).toContain("<urlset>");
  });

  it("cae a app/sitemap.ts cuando no existe public/sitemap.xml", () => {
    const resultado = leerSitemap(ROOT_SIN_SITEMAP_XML);
    expect(resultado.fuente).toBe("app/sitemap.ts");
    expect(resultado.contenido).toContain("export default function sitemap");
  });

  it("devuelve fuente null cuando no existe ningún mapa del sitio", () => {
    const resultado = leerSitemap(ROOT_SIN_NINGUN_SITEMAP);
    expect(resultado.fuente).toBeNull();
    expect(resultado.contenido).toBeNull();
  });

  it("no sigue un symlink en public/sitemap.xml que apunte fuera de public/ (hallazgo de revisión: statSync/readFileSync siguen symlinks)", (context) => {
    const raiz = mkdtempSync(path.join(os.tmpdir(), "taskflow-assets-sitemap-symlink-"));
    const archivoPrivado = path.join(raiz, "secreto.xml");
    const publicDir = path.join(raiz, "proyecto", "public");
    try {
      writeFileSync(archivoPrivado, "<contenido-privado/>");
      mkdirSync(publicDir, { recursive: true });
      symlinkSync(archivoPrivado, path.join(publicDir, "sitemap.xml"), "file");
    } catch {
      // Crear symlinks puede requerir privilegios elevados en Windows; si el entorno no lo
      // permite, se omite explícitamente (no en silencio) para que quede visible en el reporte.
      rmSync(raiz, { recursive: true, force: true });
      context.skip();
      return;
    }
    const resultado = leerSitemap(path.join(raiz, "proyecto"));
    expect(resultado.fuente).not.toBe("public/sitemap.xml");
    expect(resultado.contenido ?? "").not.toContain("contenido-privado");
    rmSync(raiz, { recursive: true, force: true });
  });

  it("no sigue un symlink en el fallback app/sitemap.ts que apunte fuera de app/ (mismo hallazgo, segundo call site)", (context) => {
    const raiz = mkdtempSync(path.join(os.tmpdir(), "taskflow-assets-sitemap-fallback-symlink-"));
    const archivoPrivado = path.join(raiz, "secreto.ts");
    const appDir = path.join(raiz, "proyecto", "app");
    try {
      writeFileSync(archivoPrivado, "export const contenidoPrivado = true;");
      mkdirSync(appDir, { recursive: true });
      symlinkSync(archivoPrivado, path.join(appDir, "sitemap.ts"), "file");
    } catch {
      rmSync(raiz, { recursive: true, force: true });
      context.skip();
      return;
    }
    const resultado = leerSitemap(path.join(raiz, "proyecto"));
    expect(resultado.fuente).not.toBe("app/sitemap.ts");
    expect(resultado.contenido ?? "").not.toContain("contenidoPrivado");
    rmSync(raiz, { recursive: true, force: true });
  });

  for (const directorio of ["public", "app"]) {
    it(`rechaza un directorio ${directorio} enlazado fuera del proyecto`, (context) => {
      const raiz = mkdtempSync(path.join(os.tmpdir(), "taskflow-assets-sitemap-directorio-"));
      const proyecto = path.join(raiz, "proyecto");
      const fuera = path.join(raiz, "fuera");
      try {
        mkdirSync(proyecto);
        mkdirSync(fuera);
        writeFileSync(path.join(fuera, directorio === "public" ? "sitemap.xml" : "sitemap.ts"), "privado");
        try {
          symlinkSync(fuera, path.join(proyecto, directorio), "junction");
        } catch {
          context.skip();
          return;
        }
        expect(leerSitemap(proyecto)).toEqual({ fuente: null, contenido: null });
      } finally {
        rmSync(raiz, { recursive: true, force: true });
      }
    });
  }

  it("no permite que app/sitemap.ts enlace a otro archivo de app/", (context) => {
    const raiz = mkdtempSync(path.join(os.tmpdir(), "taskflow-assets-sitemap-app-"));
    try {
      const app = path.join(raiz, "app");
      mkdirSync(app);
      writeFileSync(path.join(app, "privado.ts"), "privado");
      try {
        symlinkSync("privado.ts", path.join(app, "sitemap.ts"), "file");
      } catch {
        context.skip();
        return;
      }
      expect(leerSitemap(raiz)).toEqual({ fuente: null, contenido: null });
    } finally {
      rmSync(raiz, { recursive: true, force: true });
    }
  });

  it("permite un sitemap XML enlazado dentro de public/", (context) => {
    const raiz = mkdtempSync(path.join(os.tmpdir(), "taskflow-assets-sitemap-public-"));
    try {
      const publicDir = path.join(raiz, "public");
      mkdirSync(publicDir);
      writeFileSync(path.join(publicDir, "mapa.xml"), "<urlset/>");
      try {
        symlinkSync("mapa.xml", path.join(publicDir, "sitemap.xml"), "file");
      } catch {
        context.skip();
        return;
      }
      expect(leerSitemap(raiz)).toEqual({ fuente: "public/sitemap.xml", contenido: "<urlset/>" });
    } finally {
      rmSync(raiz, { recursive: true, force: true });
    }
  });
});

describe("contarAssetsPorTipo", () => {
  it("cuenta los archivos de public/ por tipo", () => {
    const resultado = contarAssetsPorTipo(ROOT_CON_SITEMAP_XML);
    expect(resultado).toEqual({
      imagen: 1, // foto.webp
      fuente: 1, // titulo.woff2
      documento: 2, // catalogo.pdf, notas.txt
      datos: 2, // precios.json, sitemap.xml
      otro: 1, // CNAME
    });
  });
});
