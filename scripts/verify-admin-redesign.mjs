import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { randomBytes, createHash } from "node:crypto";
const base = process.env.ADMIN_DESIGN_BASE_URL || "https://jhamor.purprum.com";
const qa = process.env.ADMIN_DESIGN_QA === "1";
const report = {
  at: new Date().toISOString(),
  base,
  views: [],
  compactNavigation: false,
  mobileNavigation: false,
  lazyImageUsage: false,
  galleryControls: false,
  javascriptErrors: [],
};
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  reducedMotion: "reduce",
});
let db, session;
try {
  if (qa) {
    if (
      !["localhost", "127.0.0.1"].includes(new URL(base).hostname) ||
      new URL(process.env.DATABASE_URL).pathname !== "/jhamor_test"
    )
      throw Error("QA no está aislado");
    const { PrismaClient } = await import("@prisma/client");
    db = new PrismaClient();
    const owner = await db.user.findFirstOrThrow({
      where: { role: "OWNER", active: true },
    });
    const token = randomBytes(32).toString("hex");
    session = await db.session.create({
      data: {
        userId: owner.id,
        tokenHash: createHash("sha256").update(token).digest("hex"),
        expiresAt: new Date(Date.now() + 3600000),
      },
    });
    await context.addCookies([
      {
        name: "jhamor_session",
        value: token,
        domain: new URL(base).hostname,
        path: "/",
        httpOnly: true,
        sameSite: "Lax",
      },
    ]);
  } else {
    const login = await context.request.post(base + "/api/auth/login", {
      headers: { Origin: base },
      data: {
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
      },
    });
    if (!login.ok()) throw Error("No se pudo abrir la sesión de revisión");
  }
  const page = await context.newPage();
  page.on("pageerror", (error) => report.javascriptErrors.push(error.message));
  let usageRequests = 0;
  page.on("request", (request) => {
    if (/\/api\/admin\/media\/[^/]+\/usage/.test(request.url()))
      usageRequests++;
  });
  await page.goto(base + "/admin");
  await page.locator(".admin-shell").waitFor();
  await page
    .getByRole("button", { name: "Contraer menú lateral", exact: true })
    .click();
  report.compactNavigation =
    (await page.locator(".admin-sidebar").boundingBox()).width <= 80;
  await page.getByRole("link", { name: "Imágenes", exact: true }).click();
  await page.waitForURL("**/admin/media");
  if (usageRequests)
    throw Error("La lista precargó referencias de todas las fotos");
  const media = page.locator(".media-card").first();
  if (await media.count()) {
    const responsePromise = page.waitForResponse((response) =>
      /\/api\/admin\/media\/[^/]+\/usage/.test(response.url()),
    );
    await media
      .getByRole("button", { name: "Dónde se usa", exact: true })
      .click();
    if (!(await responsePromise).ok())
      throw Error("No se pudo consultar la referencia");
    await media.locator(".media-usage-panel").waitFor();
    report.lazyImageUsage = usageRequests === 1;
    await media
      .getByRole("button", { name: "Dónde se usa", exact: true })
      .click();
    await media
      .getByRole("button", { name: "Dónde se usa", exact: true })
      .click();
    if (usageRequests !== 1)
      throw Error("Abrir otra vez la información repitió la consulta");
    if (qa) {
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({
        path: "docs/admin-library-redesign.png",
        fullPage: true,
      });
    }
  } else report.lazyImageUsage = usageRequests === 0;
  await page
    .getByRole("button", { name: "Expandir menú lateral", exact: true })
    .click();
  const routes = [
    "/admin",
    "/admin/productos",
    "/admin/productos?edit=new",
    "/admin/media",
    "/admin/configuracion",
    "/admin/pedidos",
    "/admin/clientes",
    "/admin/categorias",
    "/admin/paginas",
    "/admin/cupones",
    "/admin/historial",
    "/admin/equipo",
  ];
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 950 });
    for (const path of routes) {
      const response = await page.goto(base + path);
      await page.locator(".admin-shell").waitFor();
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1,
      );
      const headings = await page.getByRole("heading", { level: 1 }).count();
      if (!response.ok() || overflow || headings !== 1)
        throw Error(
          `${path} ${width}px: status=${response.status()} overflow=${overflow} headings=${headings}`,
        );
      report.views.push({ path, width, status: response.status(), overflow });
      if (path === "/admin" && qa && (width === 390 || width === 1440))
        await page.screenshot({
          path:
            width === 1440
              ? "docs/admin-panel-desktop.png"
              : "docs/admin-panel-mobile.png",
          fullPage: true,
        });
      if (path === "/admin/productos?edit=new")
        report.galleryControls =
          (await page
            .getByRole("group", { name: "Galería de imágenes", exact: true })
            .count()) === 1;
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + "/admin");
  await page.getByRole("button", { name: "Abrir menú", exact: true }).click();
  await page.getByRole("link", { name: "Imágenes", exact: true }).click();
  await page.waitForURL("**/admin/media");
  report.mobileNavigation = true;
  if (
    Object.values(report).some((value) => value === false) ||
    report.javascriptErrors.length
  )
    throw Error("Revisión incompleta");
  const output = qa
    ? "docs/admin-redesign-qa.json"
    : "docs/admin-redesign-production.json";
  await writeFile(output, JSON.stringify(report, null, 2) + "\n");
  console.log(
    JSON.stringify({
      views: report.views.length,
      compactNavigation: report.compactNavigation,
      mobileNavigation: report.mobileNavigation,
      lazyImageUsage: report.lazyImageUsage,
      javascriptErrors: report.javascriptErrors,
    }),
  );
} finally {
  if (qa && db) {
    if (session) await db.session.deleteMany({ where: { id: session.id } });
    await db.$disconnect();
  } else
    await context.request
      .post(base + "/api/auth/logout", { headers: { Origin: base } })
      .catch(() => {});
  await context.close();
  await browser.close();
}
