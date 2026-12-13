# taskflow-assets (servidor MCP)

Servidor MCP de solo lectura: lista assets de `public/` y lee el mapa del sitio (`public/sitemap.xml` o `app/sitemap.ts`). Registrado en `.mcp.json` de la raíz del proyecto.

## Primer uso (`dist/` no se versiona)

```bash
cd mcp/taskflow-assets
npm install
npm run build
```

Luego reinicia Claude Code y aprueba `taskflow-assets` en `/mcp`.

## Pruebas

```bash
npm test
```
