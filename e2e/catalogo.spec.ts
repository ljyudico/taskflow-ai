import { expect, test } from "@playwright/test";

test("ve el catálogo agrupado por vertical", async ({ page }) => {
  await page.goto("/catalogo");
  await expect(page.getByRole("heading", { level: 2, name: "Manufactura" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Agroindustria de Exportación" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Finanzas/Fiscal" })).toBeVisible();
});

test("filtra por una vertical", async ({ page }) => {
  await page.goto("/catalogo");
  await page.getByRole("link", { name: "Manufactura" }).click();
  await expect(page).toHaveURL(/vertical=manufactura/);
  await expect(page.getByRole("heading", { level: 2, name: "Manufactura" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Finanzas/Fiscal" })).toHaveCount(0);
});

test("muestra 'no disponible' en el paquete marcado así, en vez de ocultarlo (C3)", async ({ page }) => {
  await page.goto("/catalogo?vertical=agroindustria");
  await expect(page.getByText("Licencia Agroindustria")).toBeVisible();
  await expect(page.getByText("No disponible para esta vertical por ahora.")).toBeVisible();
});
