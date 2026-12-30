import { defineConfig, devices } from "@playwright/test";

// E2E con Playwright. Instala el navegador una vez: npx playwright install chromium
// En local levanta "npm run dev"; en CI se puede apuntar a una vista previa con E2E_URL.
const urlBase = process.env.E2E_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  // "npm run dev" (Turbopack) compila cada ruta la primera vez que se visita; varios
  // workers pidiendo rutas nuevas al mismo tiempo sobrecargan esa cola de compilación y
  // producen timeouts que no son del código. Un solo worker evita esa contención.
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: urlBase, trace: "on-first-retry" },
  // Turbopack compila cada ruta —y cada Server Action, la primera vez que se invoca— al
  // vuelo (dev); eso puede tardar más que los timeouts por defecto, sobre todo recién
  // levantado el servidor.
  expect: { timeout: 15_000 },
  timeout: 60_000,
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: process.env.E2E_URL
    ? undefined
    : {
        command: "npm run dev",
        url: urlBase,
        reuseExistingServer: !process.env.CI,
        env: { DATOS_MODO: "memoria" },
        timeout: 120_000,
      },
});
