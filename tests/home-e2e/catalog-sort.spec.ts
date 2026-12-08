import { expect, test } from "@playwright/test";
import publication from "../fixtures/home-publication.json";

const options = [
  { value: "featured", label: "Destacados" },
  { value: "new", label: "Más recientes" },
  { value: "price-asc", label: "Menor precio" },
  { value: "price-desc", label: "Mayor precio" },
];

for (const width of [320, 390, 601, 1440]) {
  test(`all catalog sort labels fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/productos");
    await page.evaluate(() => document.fonts.ready);
    const sort = page.getByRole("combobox", { name: /Ordenar colección/ });
    const search = page.getByRole("textbox", { name: "Buscar muebles" });
    const submit = page.getByRole("button", { name: "Buscar", exact: true });
    const cards = page
      .locator(".catalog-section .product-grid")
      .getByRole("heading");
    await expect(cards).toHaveCount(publication.products.length);
    await search.fill("muestra");

    const assertLabel = async (label: string) => {
      const text = sort.getByText(label, { exact: true });
      await expect(text).toBeVisible();
      expect(
        await text.evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBeLessThanOrEqual(0);
    };
    await assertLabel(options[0].label);
    for (const { value, label } of [...options.slice(1), options[0]]) {
      await sort.click();
      const list = page.getByRole("listbox");
      await expect(list.getByRole("option")).toHaveText(
        options.map((item) => item.label),
      );
      const popup = await list.boundingBox();
      expect(popup!.x).toBeGreaterThanOrEqual(0);
      expect(popup!.x + popup!.width).toBeLessThanOrEqual(width);
      await list.getByRole("option", { name: label, exact: true }).click();
      await expect(list).toBeHidden();
      await assertLabel(label);
      await expect(search).toHaveValue("muestra");
      await submit.click();
      await expect(page).toHaveURL(new RegExp(`[?&]orden=${value}(?:&|$)`));
      await assertLabel(label);
      if (value === "price-asc" || value === "price-desc") {
        const sorted = publication.products.toSorted((a, b) =>
          value === "price-asc" ? a.price - b.price : b.price - a.price,
        );
        await expect(cards).toHaveText(sorted.map((item) => item.name));
      }
    }
    if (width <= 600) {
      const input = (await search.boundingBox())!;
      const control = (await sort.boundingBox())!;
      const button = (await submit.boundingBox())!;
      expect(input.width).toBeGreaterThanOrEqual(230);
      expect(control.y).toBeGreaterThanOrEqual(input.y + input.height);
      expect(button.x).toBeGreaterThanOrEqual(control.x + control.width);
      expect(button.x + button.width).toBeLessThanOrEqual(
        input.x + input.width + 1,
      );
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
}
