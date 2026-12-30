import { expect, test } from "@playwright/test";

test("agrega un paquete desde el catálogo, lo ve en el carrito y lo quita", async ({ page }) => {
  await page.goto("/catalogo?vertical=manufactura");

  const tarjeta = page.getByText("Sprint de diagnóstico Manufactura").locator("..");
  await tarjeta.getByRole("button", { name: "Agregar al carrito" }).click();

  await expect(page).toHaveURL(/\/carrito$/);
  await expect(page.getByText("Sprint de diagnóstico Manufactura")).toBeVisible();
  await expect(page.getByText("$29 USD/mes").first()).toBeVisible();
  await expect(page.getByText("Total orientativo")).toBeVisible();

  await page.getByRole("button", { name: "Quitar", exact: true }).click();
  await expect(page.getByText("Tu carrito está vacío.")).toBeVisible();
});
