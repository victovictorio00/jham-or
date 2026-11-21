import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { randomBytes, randomUUID, createHash } from "node:crypto";
import sharp from "sharp";
import { chooseOption } from "../helpers/select";
const db = new PrismaClient();
test.afterAll(() => db.$disconnect());
test("remove gallery photos visually, identify active uses and delete obsolete variant gallery references", async ({
  page,
  playwright,
}) => {
  test.setTimeout(120000);
  const owner = await db.user.findFirstOrThrow({
    where: { role: "OWNER", active: true },
  });
  const token = randomBytes(32).toString("hex");
  const session = await db.session.create({
    data: {
      tokenHash: createHash("sha256").update(token).digest("hex"),
      userId: owner.id,
      expiresAt: new Date(Date.now() + 3600000),
    },
  });
  const api = await playwright.request.newContext({
    baseURL: "http://localhost:3012",
    extraHTTPHeaders: {
      Origin: "http://localhost:3012",
      Cookie: "jhamor_session=" + token,
    },
  });
  await page.context().addCookies([
    {
      name: "jhamor_session",
      value: token,
      domain: "localhost",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
  ]);
  const suffix = randomUUID();
  const productIds: string[] = [];
  const image = await sharp({
    create: { width: 800, height: 500, channels: 3, background: "#a8ba8e" },
  })
    .png()
    .toBuffer();
  const upload = async (name: string) => {
    const response = await api.post("/api/admin/upload", {
      multipart: {
        file: {
          name: name + "-" + suffix + ".png",
          mimeType: "image/png",
          buffer: image,
        },
      },
    });
    expect(response.ok()).toBeTruthy();
    return await response.json();
  };
  const category = await db.category.findFirstOrThrow({
    where: { active: true },
  });
  const base = {
    name: "Mueble de control " + suffix,
    slug: "qa-media-" + suffix,
    sku: "qa-media-" + suffix,
    description: "Prueba de biblioteca",
    categoryId: category.id,
    price: 10000,
    salePrice: null,
    image: "/images/chair.webp",
    gallery: [],
    material: "Madera",
    dimensions: "50 x 50",
    finishes: [],
    leadDays: 7,
    stock: 3,
    madeToOrder: false,
    featured: false,
    active: true,
  };
  try {
    const main = await upload("qa-media-main");
    const obsolete = await upload("qa-media-obsolete");
    const variant = {
      id: randomUUID(),
      name: "Natural",
      price: 12000,
      stock: 3,
      image: main.url,
      gallery: [],
    };
    expect(
      (
        await api.post("/api/admin/products", {
          data: { ...base, gallery: [obsolete.url], variants: [variant] },
        })
      ).ok(),
    ).toBeTruthy();
    const product = await db.product.findUniqueOrThrow({
      where: { slug: base.slug },
    });
    productIds.push(product.id);
    expect(product.gallery).toEqual([]);
    await db.product.update({
      where: { id: product.id },
      data: { gallery: [obsolete.url] },
    });
    const unused = await api.get(`/api/admin/media/${obsolete.id}/usage`);
    expect(unused.ok()).toBeTruthy();
    const usage = await unused.json();
    expect(usage.canDelete).toBe(true);
    expect(
      usage.references.some((r: { kind: string }) => r.kind === "obsolete"),
    ).toBe(true);
    expect((await api.delete(`/api/admin/media/${obsolete.id}`)).status()).toBe(
      200,
    );
    expect(
      (await db.product.findUniqueOrThrow({ where: { id: product.id } }))
        .gallery,
    ).toEqual([]);
    expect(
      await db.media.findUnique({ where: { id: obsolete.id } }),
    ).toBeNull();
    expect((await api.get(obsolete.url)).status()).toBe(404);
    expect((await api.get(main.url)).status()).toBe(200);
    expect((await api.delete(`/api/admin/media/${main.id}`)).status()).toBe(
      409,
    );
    const anonymous = await playwright.request.newContext({
      baseURL: "http://localhost:3012",
    });
    expect(
      (await anonymous.get(`/api/admin/media/${main.id}/usage`)).status(),
    ).toBe(401);
    await anonymous.dispose();
    await page.goto("/admin/media?q=" + encodeURIComponent(main.name));
    const card = page.getByRole("article", { name: main.name, exact: true });
    let usageCalls = 0;
    page.on("request", (request) => {
      if (request.url().includes("/usage")) usageCalls++;
    });
    await expect(card).toBeVisible();
    expect(usageCalls).toBe(0);
    await card
      .getByRole("button", { name: "Dónde se usa", exact: true })
      .click();
    await expect(
      card.getByRole("link", { name: new RegExp(base.name) }).first(),
    ).toHaveAttribute("href", "/admin/productos?edit=" + product.id);
    expect(usageCalls).toBe(1);
    await card
      .getByRole("button", { name: "Dónde se usa", exact: true })
      .click();
    await card
      .getByRole("button", { name: "Dónde se usa", exact: true })
      .click();
    expect(usageCalls).toBe(1);
    page.on("dialog", (dialog) => dialog.accept());
    await card
      .getByRole("button", {
        name: "Eliminar imagen " + main.name,
        exact: true,
      })
      .click();
    await expect(card.getByRole("status")).toContainText("está en uso");
    await expect(
      card.getByRole("region", { name: "Uso de " + main.name }),
    ).toBeVisible();
    const gallery = await upload("qa-gallery");
    const simple = {
      ...base,
      name: "Mueble con galería " + suffix,
      slug: "qa-gallery-" + suffix,
      sku: "qa-gallery-" + suffix,
      gallery: [gallery.url],
    };
    expect(
      (await api.post("/api/admin/products", { data: simple })).ok(),
    ).toBeTruthy();
    const record = await db.product.findUniqueOrThrow({
      where: { slug: simple.slug },
    });
    productIds.push(record.id);
    await page.goto("/admin/productos?edit=" + record.id);
    const primary = page.locator('[data-field="image"]');
    await primary.locator(".field-caption").click();
    await expect(primary.getByAltText("Imagen seleccionada")).toBeVisible();
    await primary
      .getByRole("button", {
        name: "Quitar imagen de imagen principal",
        exact: true,
      })
      .click();
    await expect(primary.getByAltText("Imagen seleccionada")).toHaveCount(0);
    await page
      .getByRole("button", { name: "Guardar cambios", exact: true })
      .click();
    await expect(page).toHaveURL("/admin/productos?edit=" + record.id);
    expect(
      (await db.product.findUniqueOrThrow({ where: { id: record.id } })).image,
    ).toBe("/images/chair.webp");
    await chooseOption(page, "Imagen principal", "/images/chair.webp");
    const group = page.getByRole("group", {
      name: "Galería de imágenes",
      exact: true,
    });
    await expect(group.locator(".image-list-grid li")).toHaveCount(1);
    await page.screenshot({
      path: "docs/admin-product-gallery.png",
      fullPage: true,
    });
    await group
      .getByRole("button", { name: "Quitar imagen 1", exact: true })
      .click();
    await expect(group.locator(".image-list-grid li")).toHaveCount(0);
    await page
      .getByRole("button", { name: "Guardar cambios", exact: true })
      .click();
    await expect(page).toHaveURL("/admin/productos");
    expect(
      (await db.product.findUniqueOrThrow({ where: { id: record.id } }))
        .gallery,
    ).toEqual([]);
    expect((await api.delete(`/api/admin/media/${gallery.id}`)).status()).toBe(
      200,
    );
  } finally {
    for (const id of productIds)
      await api.delete("/api/admin/products/" + id).catch(() => {});
    await api.dispose();
    await db.session.deleteMany({ where: { id: session.id } });
  }
});
