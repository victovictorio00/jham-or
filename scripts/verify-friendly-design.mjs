import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
const base = process.env.DESIGN_BASE_URL || "http://localhost:3012";
const output =
  process.env.DESIGN_REPORT || "docs/friendly-design-verification.json";
const browser = await chromium.launch();
const report = {
  at: new Date().toISOString(),
  base,
  views: [],
  productHover: false,
  buttonHover: false,
  keyboardFocus: false,
  headerPreview: false,
  searchShortcut: false,
  publicApiRequests: 0,
  javascriptErrors: [],
};
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => report.javascriptErrors.push(error.message));
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/"))
      report.publicApiRequests++;
  });
  await page.goto(base);
  await page.locator(".home-welcome h1").waitFor();
  const products = await page.locator(".product-card").count();
  if (products > 6) throw Error("Más de seis productos en portada");
  const prices = await page.locator(".product-price").allTextContents();
  if (prices.some((price) => /^0S\//.test(price.trim())))
    throw Error("Cero espurio delante del precio");
  const card = page.locator(".product-card").first();
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  await page.mouse.move(0, 0);
  const before = await card.evaluate((el) => getComputedStyle(el).boxShadow);
  await card.hover();
  await page.waitForTimeout(400);
  const after = await card.evaluate((el) => getComputedStyle(el).boxShadow);
  report.productHover =
    before !== after &&
    (await card.locator(".product-details-link").isVisible());
  if (!report.productHover) throw Error("Hover de tarjeta ausente");
  await page.screenshot({ path: "docs/friendly-product-hover.png" });
  const cta = page.getByRole("link", { name: "Explorar muebles", exact: true });
  await cta.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1100);
  await page.mouse.move(0, 0);
  const normal = await cta.evaluate(
    (el) => getComputedStyle(el).backgroundColor,
  );
  await cta.hover();
  await page.waitForTimeout(300);
  report.buttonHover =
    normal !==
    (await cta.evaluate((el) => getComputedStyle(el).backgroundColor));
  await page.keyboard.press("Tab");
  await cta.focus();
  report.keyboardFocus = await cta.evaluate(
    (el) => getComputedStyle(el).outlineStyle !== "none",
  );
  await page
    .getByRole("link", { name: "Colección", exact: true })
    .first()
    .hover();
  await page.locator(".nav-preview-panel").waitFor();
  report.headerPreview =
    (await page.locator(".nav-quick-product").count()) <= 6;
  await page.mouse.move(0, 0);
  await page.getByRole("link", { name: "Buscar muebles", exact: true }).click();
  await page.waitForURL("**/productos#buscar-muebles");
  await page
    .getByRole("textbox", { name: "Buscar muebles", exact: true })
    .waitFor();
  report.searchShortcut = true;
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 950 });
    for (const path of [
      "/",
      "/productos",
      "/productos/sofa-olivo",
      "/nosotros",
      "/contacto",
      "/auth/registro",
      "/carrito",
    ]) {
      const response = await page.goto(base + path);
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1,
      );
      const title = await page.locator("h1").count();
      if (!response.ok() || overflow || title !== 1)
        throw Error(
          `${width}px ${path}: status=${response.status()} overflow=${overflow} h1=${title}`,
        );
      if (path === "/") {
        const photoFits = await page
          .locator(".home-essence .essence-photo")
          .evaluate((el) => el.getBoundingClientRect().right <= innerWidth + 1);
        const footerReadable = await page
          .locator(".footer-main a:not(.wordmark)")
          .first()
          .evaluate((el) => parseFloat(getComputedStyle(el).fontSize) >= 13);
        if (!photoFits || !footerReadable)
          throw Error(`Contenido no adaptado en ${width}px`);
      }
      report.views.push({
        width,
        path,
        status: response.status(),
        overflow,
        title,
      });
      if (path === "/" && (width === 390 || width === 1440)) {
        for (
          let position = 0;
          position < (await page.evaluate(() => document.body.scrollHeight));
          position += 650
        ) {
          await page.evaluate((y) => window.scrollTo(0, y), position);
          await page.waitForTimeout(90);
        }
        await page.evaluate(() => scrollTo(0, 0));
        await page.waitForTimeout(1100);
        await page.screenshot({
          path:
            width === 1440
              ? "docs/friendly-home-desktop.png"
              : "docs/friendly-home-mobile.png",
          fullPage: true,
        });
      }
    }
  }
  if (
    Object.values(report).some((value) => value === false) ||
    report.javascriptErrors.length ||
    report.publicApiRequests
  )
    throw Error("Verificación visual incompleta");
  await writeFile(output, JSON.stringify(report, null, 2) + "\n");
  console.log(JSON.stringify(report, null, 2));
  await context.close();
} finally {
  await browser.close();
}
