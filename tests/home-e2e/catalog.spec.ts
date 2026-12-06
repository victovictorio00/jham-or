import { expect, test } from "@playwright/test";
import publication from "../fixtures/home-publication.json";

for (const width of [390, 1440]) {
  test(`catalog search and category can be cleared at ${width}px`, async ({
    page,
  }) => {
    await page.route("**/*", (route) => {
      const request = route.request();
      return new URL(request.url()).hostname === "127.0.0.1" &&
        request.method() === "GET"
        ? route.continue()
        : route.abort();
    });
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/productos");
    const grid = page.locator(".catalog-section .product-grid");
    const cards = grid.getByRole("heading");
    await expect(cards).toHaveCount(publication.products.length);
    await page
      .locator(".category-tabs")
      .getByRole("link", { name: "Sala", exact: true })
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sala");
    await expect(cards).toHaveCount(
      publication.products.filter((item) => item.category.slug === "sala")
        .length,
    );
    const search = page.getByRole("textbox", { name: "Buscar muebles" });
    await search.fill("sin coincidencia");
    await page.getByRole("button", { name: "Buscar", exact: true }).click();
    await expect(
      page.getByRole("heading", {
        name: "No encontramos muebles con esos filtros",
      }),
    ).toBeVisible();
    await expect(cards).toHaveCount(0);
    await expect(page).toHaveURL(/[?&]q=sin\+coincidencia/);
    await page.screenshot({
      path: `var/frontend-acceptance/fixture-no-matches-${width}.png`,
      fullPage: true,
    });
    await page.getByRole("link", { name: "Quitar filtros" }).click();
    await expect(page).toHaveURL(/\/productos$/);
    await expect(search).toHaveValue("");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Nuestra colección",
    );
    await expect(cards).toHaveCount(publication.products.length);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    expect(errors).toEqual([]);
  });
}
