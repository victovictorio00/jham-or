import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) => {
    const request = route.request();
    return new URL(request.url()).hostname === "127.0.0.1" && request.method() === "GET"
      ? route.continue()
      : route.abort();
  });
});

test("mobile Escape returns to the menu with or without a preview", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.locator(".mobile-menu");
  const nav = page.getByRole("navigation", { name: "Navegación principal" });
  const about = nav.getByRole("link", { name: "Nuestra esencia" });
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await about.focus();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");

  await page.keyboard.press("Enter");
  await nav.getByRole("link", { name: "Colección", exact: true }).focus();
  const close = page.getByRole("button", { name: "Cerrar accesos rápidos" });
  await expect(close).toBeVisible();
  await close.focus();
  await page.keyboard.press("Escape");
  await expect(close).toHaveCount(0);
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");

  await page.keyboard.press("Enter");
  await about.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/nosotros$/);
  await expect(menu).toHaveAttribute("aria-expanded", "false");
});

test("desktop Escape restores the preview button; outside pointer only dismisses", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const link = page.getByRole("link", { name: "Colección", exact: true });
  const toggle = page.getByRole("button", { name: "Mostrar productos de Colección" });
  const close = page.getByRole("button", { name: "Cerrar accesos rápidos" });
  await link.focus();
  await expect(close).toBeVisible();
  await close.focus();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(close).toHaveCount(0);

  await link.hover();
  await expect(close).toBeVisible();
  const outside = page.getByRole("button", { name: /^(Pausar|Reanudar) carrusel$/ });
  const box = await outside.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await expect(close).toHaveCount(0);
  await expect(outside).toBeFocused();
});

test("desktop preview regains focus after resizing an open mobile menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.locator(".mobile-menu");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await expect(menu).toBeHidden();
  await page.getByRole("link", { name: "Colección", exact: true }).focus();
  const close = page.getByRole("button", { name: "Cerrar accesos rápidos" });
  await expect(close).toBeVisible();
  await close.focus();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Mostrar productos de Colección" })).toBeFocused();
  await expect(close).toHaveCount(0);
});
