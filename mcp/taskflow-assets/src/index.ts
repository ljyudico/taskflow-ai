import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  RutaFueraDePublicError,
  contarAssetsPorTipo,
  leerSitemap,
  listarAssets,
} from "./assets.js";

const root = process.env.TASKFLOW_ROOT ?? ".";
const rutaPublic = path.join(root, "public");
if (!existsSync(rutaPublic) || !statSync(rutaPublic).isDirectory()) {
  console.error(
    `TASKFLOW_ROOT="${root}" no contiene una carpeta public/ (se esperaba "${rutaPublic}"). Revisa TASKFLOW_ROOT en .mcp.json.`,
  );
  process.exit(1);
}

const server = new McpServer({
  name: "taskflow-assets",
  version: "0.1.0",
});

server.registerTool(
  "listar_assets",
  {
    description:
      "Lista archivos y subcarpetas de una carpeta de public/ (solo lectura, no recursivo); las subcarpetas aparecen con tipo \"carpeta\".",
    inputSchema: {
      carpeta: z.string().default("."),
      limite: z.number().int().positive().max(200).default(50),
    },
    annotations: { readOnlyHint: true },
  },
  ({ carpeta, limite }) => {
    try {
      const assets = listarAssets(root, carpeta, limite);
      return {
        content: [{ type: "text", text: JSON.stringify(assets, null, 2) }],
      };
    } catch (error) {
      if (error instanceof RutaFueraDePublicError) {
        return { content: [{ type: "text", text: error.message }], isError: true };
      }
      // No se propaga el error original: podría incluir rutas absolutas del
      // servidor (ej. un error de Node por un carácter inválido en la ruta).
      console.error("listar_assets falló:", error);
      return {
        content: [{ type: "text", text: "No se pudo listar la carpeta solicitada." }],
        isError: true,
      };
    }
  },
);

server.registerTool(
  "leer_sitemap",
  {
    description:
      "Devuelve public/sitemap.xml o, si no existe, app/sitemap.ts (solo lectura).",
    inputSchema: {},
    annotations: { readOnlyHint: true },
  },
  () => {
    const resultado = leerSitemap(root);
    return {
      content: [{ type: "text", text: JSON.stringify(resultado, null, 2) }],
    };
  },
);

server.registerTool(
  "contar_assets_por_tipo",
  {
    description:
      "Cuenta cuántos archivos hay en public/ por tipo: imagen, fuente, documento, datos, otro (solo lectura).",
    inputSchema: {},
    annotations: { readOnlyHint: true },
  },
  () => {
    const conteo = contarAssetsPorTipo(root);
    return {
      content: [{ type: "text", text: JSON.stringify(conteo, null, 2) }],
    };
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("taskflow-assets MCP server conectado por stdio");
}

main().catch((error) => {
  console.error("Error al iniciar el servidor MCP taskflow-assets:", error);
  process.exit(1);
});
