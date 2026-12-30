import { expect, test } from "@playwright/test";

test("confirma un pedido con datos de contacto válidos y ve su estado", async ({ page }) => {
  await page.goto("/catalogo?vertical=manufactura");
  const tarjeta = page.getByText("Sprint de diagnóstico Manufactura").locator("..");
  await tarjeta.getByRole("button", { name: "Agregar al carrito" }).click();

  await page.getByRole("link", { name: "Confirmar pedido" }).click();
  await expect(page).toHaveURL(/\/pedido\/confirmar/);

  await page.getByLabel("Nombre").fill("Ana Pérez");
  await page.getByLabel("Email").fill("ana@empresa.com");
  await page.getByLabel("Empresa").fill("Empresa SA");
  await page.getByRole("button", { name: "Confirmar pedido" }).click();

  // Esta Server Action se compila recién al primer envío (Turbopack, dev): más margen
  // que el resto de las aserciones, que esperan rutas ya visitadas antes en el test.
  await expect(page).toHaveURL(/\/pedido\/[0-9a-f-]+$/, { timeout: 30_000 });
  await expect(page.getByRole("heading", { name: "Tu pedido" })).toBeVisible();
  await expect(page.getByText("Pendiente de contacto")).toBeVisible();
  await expect(page.getByText("Sprint de diagnóstico Manufactura")).toBeVisible();

  const url = page.url();
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Tu pedido" })).toBeVisible();
});

test("un id de pedido inexistente muestra un estado claro, no un error", async ({ page }) => {
  await page.goto("/pedido/00000000-0000-0000-0000-000000000000");
  await expect(page.getByRole("heading", { name: "Pedido no encontrado" })).toBeVisible();
});
