import { expect, test } from "@playwright/test";

for (const width of [320, 390, 1440]) {
  test(`product description and notices remain readable at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/productos/pieza-de-muestra-0");
    const detail = page.locator(".product-detail:visible");
    const description = detail.locator(".detail-copy > .pre-line");
    await expect(description).toContainText("Datos sintéticos");
    await expect(detail.locator(".eyebrow")).toHaveCSS("font-size", "12px");
    await expect(detail.locator(".eyebrow")).toContainText("JHAM-OR");
    const notices = detail.locator(".purchase > p, .detail-benefits p");
    await expect(notices).toHaveCount(4);
    for (const text of [description, ...(await notices.all())]) {
      await expect(text).toBeVisible();
      const metrics = await text.evaluate((element) => {
        const { fontSize, lineHeight } = getComputedStyle(element);
        const range = document.createRange();
        range.selectNodeContents(element);
        const box = element.getBoundingClientRect();
        return {
          size: parseFloat(fontSize),
          leading: parseFloat(lineHeight),
          fits: [...range.getClientRects()].every(
            (line) => line.left >= box.left - 1 && line.right <= box.right + 1,
          ),
        };
      });
      expect(metrics.size).toBeGreaterThanOrEqual(15);
      expect(metrics.size).toBeLessThanOrEqual(16);
      expect(metrics.leading).toBeGreaterThanOrEqual(metrics.size * 1.5);
      expect(metrics.fits).toBe(true);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
}
