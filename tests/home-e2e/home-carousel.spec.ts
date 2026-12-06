import { expect, test } from "@playwright/test";
import publication from "../fixtures/home-publication.json";

test.beforeEach(async ({ page }) => {
  // No external traffic or writes: the real app uses only the synthetic snapshot.
  await page.route("**/*", (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.hostname !== "127.0.0.1" || request.method() !== "GET")
      return route.abort();
    return route.continue();
  });
});

for (const width of [1440, 390, 320]) {
  test(`home playback and responsive layout at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width > 600 ? 1000 : 844 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.clock.install();
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Tu casa, un poco más tú.",
    );
    await expect(
      page.getByRole("button", { name: "Pausar carrusel" }),
    ).toBeVisible();
    await expect
      .poll(() =>
        page
          .locator(".carousel-slide.is-active img")
          .evaluate(
            (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
          ),
      )
      .toBe(true);
    await expect(page.locator(".carousel-dots button")).toHaveCount(
      publication.settings.heroImages.length,
    );
    await page.clock.pauseAt(new Date(Date.now() + 1000));
    await page.getByRole("button", { name: "Pausar carrusel" }).focus();
    await page.keyboard.press("Space");
    await expect(
      page.getByRole("button", { name: "Reanudar carrusel" }),
    ).toBeFocused();
    await page.getByRole("button", { name: "Imagen siguiente" }).click();
    await expect(page.locator(".carousel-slide.is-active")).toHaveAttribute(
      "data-image",
      "/images/dining.webp",
    );
    await page
      .getByRole("link", { name: "Explorar muebles", exact: true })
      .focus();
    await page.clock.runFor(18000);
    await expect(page.locator(".carousel-slide.is-active")).toHaveAttribute(
      "data-image",
      "/images/dining.webp",
    );
    await page.getByRole("button", { name: "Reanudar carrusel" }).click();
    await expect(
      page.getByRole("button", { name: "Pausar carrusel" }),
    ).toBeFocused();
    await page.clock.runFor(12000);
    await expect(page.locator(".carousel-slide.is-active")).toHaveAttribute(
      "data-image",
      "/images/dining.webp",
    );
    await page
      .getByRole("link", { name: "Explorar muebles", exact: true })
      .focus();
    await page.clock.runFor(5999);
    await expect(page.locator(".carousel-slide.is-active")).toHaveAttribute(
      "data-image",
      "/images/dining.webp",
    );
    await page.clock.runFor(1);
    await expect(page.locator(".carousel-slide.is-active")).toHaveAttribute(
      "data-image",
      "/images/room.webp",
    );

    // Keyboard navigation still works while focus blocks autoplay.
    await page.getByRole("button", { name: "Mostrar imagen 1" }).click();
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator(".carousel-slide.is-active")).toHaveAttribute(
      "data-image",
      "/images/shelf.webp",
    );
    await page.clock.runFor(12000);
    await expect(page.locator(".carousel-slide.is-active")).toHaveAttribute(
      "data-image",
      "/images/shelf.webp",
    );
    await page.keyboard.press("ArrowRight");
    await expect(page.locator(".carousel-slide.is-active")).toHaveAttribute(
      "data-image",
      "/images/hero.webp",
    );
    await page.getByRole("button", { name: "Pausar carrusel" }).click();
    await page
      .getByRole("link", { name: "Explorar muebles", exact: true })
      .focus();

    const layout = await page.evaluate(() => {
      const luminance = (color: string) => {
        const channels = color
          .match(/[\d.]+/g)!
          .slice(0, 3)
          .map(Number)
          .map((value) => {
            const channel = value / 255;
            return channel <= 0.04045
              ? channel / 12.92
              : ((channel + 0.055) / 1.055) ** 2.4;
          });
        return (
          channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
        );
      };
      const dot = document.querySelectorAll(".carousel-dots button")[1];
      const foreground = luminance(
        getComputedStyle(dot, "::after").backgroundColor,
      );
      const background = luminance(
        getComputedStyle(document.querySelector(".home-carousel")!)
          .backgroundColor,
      );
      const toolbar = document
        .querySelector(".carousel-controls")!
        .getBoundingClientRect();
      const photo = document
        .querySelector(".carousel-slide.is-active")!
        .getBoundingClientRect();
      return {
        dotContrast:
          (Math.max(foreground, background) + 0.05) /
          (Math.min(foreground, background) + 0.05),
        overflow: document.documentElement.scrollWidth > innerWidth,
        overlap: toolbar.top < photo.bottom - 1,
        ratio: photo.width / photo.height,
        controls: Array.from(
          document.querySelectorAll(".home-carousel button"),
        ).map((button) => {
          const rect = button.getBoundingClientRect();
          return {
            name: button.getAttribute("aria-label"),
            width: rect.width,
            height: rect.height,
            right: rect.right,
            left: rect.left,
          };
        }),
      };
    });
    expect(layout.dotContrast).toBeGreaterThanOrEqual(3);
    expect(layout.overflow).toBe(false);
    expect(layout.overlap).toBe(false);
    expect(layout.ratio).toBeCloseTo(width > 600 ? 16 / 7 : 4 / 3, 1);
    for (const control of layout.controls) {
      expect(control.width, control.name ?? "control").toBeGreaterThanOrEqual(
        24,
      );
      expect(control.height).toBeGreaterThanOrEqual(24);
      expect(control.left).toBeGreaterThanOrEqual(0);
      expect(control.right).toBeLessThanOrEqual(width);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: `var/home-carousel-${width}.png`,
      fullPage: true,
    });
    await page.screenshot({ path: `var/home-carousel-${width}-viewport.png` });
    // Pointer drag remains available while explicitly paused; vertical scroll
    // gestures must not select a different slide.
    const photo = await page.locator(".carousel-slide.is-active").boundingBox();
    if (!photo) throw new Error("Missing carousel viewport");
    const x = photo.x + photo.width * 0.6;
    const y = photo.y + photo.height * 0.5;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 70, y, { steps: 5 });
    await page.mouse.up();
    await expect(page.locator(".carousel-slide.is-active")).toHaveAttribute(
      "data-image",
      "/images/dining.webp",
    );
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 10, y + 60, { steps: 5 });
    await page.mouse.up();
    await expect(page.locator(".carousel-slide.is-active")).toHaveAttribute(
      "data-image",
      "/images/dining.webp",
    );
    await page.clock.runFor(12000);
    await expect(page.locator(".carousel-slide.is-active")).toHaveAttribute(
      "data-image",
      "/images/dining.webp",
    );
    expect(errors).toEqual([]);
  });
}

for (const width of [1440, 390, 320]) {
  test(`icon controls fit a single light row below the photo at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const carousel = page.getByRole("region", { name: "Carrusel de portada" });
    const playback = carousel.getByRole("button", { name: "Pausar carrusel" });
    await expect(playback).toBeEnabled();
    const layout = await carousel.evaluate((element) => {
      const photo = element
        .querySelector(".carousel-frame")!
        .getBoundingClientRect();
      const row = element.querySelector(".carousel-controls")!;
      const buttons = [...element.querySelectorAll("button")].map((button) =>
        button.getBoundingClientRect(),
      );
      return {
        photoBottom: photo.bottom,
        photoWidth: photo.width,
        playbackWidth: buttons[0].width,
        topButton: Math.min(...buttons.map((button) => button.top)),
        buttonSpan:
          Math.max(...buttons.map((button) => button.bottom)) -
          Math.min(...buttons.map((button) => button.top)),
        rowHeight: row.getBoundingClientRect().height,
        rowBackground: getComputedStyle(row).backgroundColor,
        rowBorder: getComputedStyle(row).borderTopWidth,
      };
    });
    expect.soft(layout.playbackWidth).toBeLessThanOrEqual(40);
    expect.soft(layout.topButton).toBeGreaterThanOrEqual(layout.photoBottom);
    expect.soft(layout.buttonSpan).toBeLessThanOrEqual(44);
    expect.soft(layout.rowHeight).toBeLessThanOrEqual(56);
    expect.soft(layout.rowBackground).toBe("rgba(0, 0, 0, 0)");
    expect.soft(layout.rowBorder).toBe("0px");
    if (width <= 390)
      expect.soft(layout.photoWidth).toBeGreaterThan(width * 0.88);
    await carousel.getByRole("button", { name: "Imagen anterior" }).focus();
    await page.keyboard.press("Shift+Tab");
    await expect(playback).toBeFocused();
    await expect(playback).toHaveCSS("outline-style", "solid");
    await expect(playback).toHaveCSS("outline-width", "3px");
  });
}

test("mobile shows the whole lead photo at full width without arrow overlap", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const photo = page.locator(".carousel-slide.is-active img");
  await expect
    .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  const frame = await photo.evaluate((img: HTMLImageElement) => {
    const box = img.getBoundingClientRect();
    return {
      bottom: box.bottom,
      visibleFraction: Math.min(
        1,
        (box.height * img.naturalWidth) / (box.width * img.naturalHeight),
      ),
      fit: getComputedStyle(img).objectFit,
    };
  });
  expect(frame.fit).toBe("contain");
  expect.soft(frame.visibleFraction).toBeGreaterThanOrEqual(0.98);
  for (const name of ["Imagen anterior", "Imagen siguiente"]) {
    const arrow = await page.getByRole("button", { name }).boundingBox();
    expect.soft(arrow?.y).toBeGreaterThanOrEqual(frame.bottom);
  }
});

test("reduced motion is respected on load and on preference changes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Reanudar carrusel" }),
  ).toBeDisabled();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  await page.clock.runFor(18000);
  await expect(page.locator(".carousel-slide.is-active")).toHaveAttribute(
    "data-image",
    "/images/hero.webp",
  );
  await page.getByRole("button", { name: "Imagen siguiente" }).click();
  await expect(page.locator(".carousel-slide.is-active")).toHaveAttribute(
    "data-image",
    "/images/dining.webp",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(
    page.getByRole("button", { name: "Pausar carrusel" }),
  ).toBeEnabled();
  await page
    .getByRole("link", { name: "Explorar muebles", exact: true })
    .focus();
  await page.clock.runFor(6000);
  await expect(page.locator(".carousel-slide.is-active")).toHaveAttribute(
    "data-image",
    "/images/room.webp",
  );
});
