// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { HomeCarousel } from "../src/components/home-carousel";

vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    onLoad,
  }: {
    src: string;
    alt: string;
    onLoad: () => void;
  }) => <img src={src} alt={alt} onLoad={onLoad} />,
}));
const images = [
  "/images/hero.webp",
  "/images/dining.webp",
  "/images/room.webp",
];
let motion: MediaQueryList;
beforeEach(() => {
  vi.useFakeTimers();
  motion = Object.assign(new EventTarget(), {
    matches: false,
    media: "(prefers-reduced-motion: reduce)",
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
  });
  vi.stubGlobal("matchMedia", () => motion);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
function mount() {
  const view = render(<HomeCarousel images={images} />);
  fireEvent.load(screen.getByAltText("Colección Jham-or, ambiente 1"));
  return view;
}
function advance(ms: number) {
  act(() => vi.advanceTimersByTime(ms));
}
function active(number: number) {
  expect(
    screen.getByRole("group", { name: `Imagen ${number} de 3` }),
  ).toBeTruthy();
}

test("the carousel has no visible text or decorative playback status", () => {
  mount();
  const carousel = screen.getByRole("region", { name: "Carrusel de portada" });
  for (const name of ["Pausar carrusel", "Reanudar carrusel"]) {
    expect(carousel.textContent?.trim()).toBe("");
    expect(screen.queryByRole("status")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name }));
  }
});

test("explicit pause survives manual navigation and blur; resume starts a fresh six seconds", () => {
  mount();
  advance(5999);
  active(1);
  advance(1);
  active(2);
  fireEvent.click(screen.getByRole("button", { name: "Pausar carrusel" }));
  expect(
    screen.getByRole("button", { name: "Reanudar carrusel" }),
  ).toBeTruthy();
  advance(18000);
  active(2);
  fireEvent.click(screen.getByRole("button", { name: "Imagen siguiente" }));
  active(3);
  fireEvent.focus(screen.getByRole("button", { name: "Mostrar imagen 1" }));
  fireEvent.blur(screen.getByRole("button", { name: "Mostrar imagen 1" }));
  advance(18000);
  active(3);
  fireEvent.click(screen.getByRole("button", { name: "Reanudar carrusel" }));
  advance(5999);
  active(3);
  advance(1);
  active(1);
});

test("any focus within the carousel suspends rotation until focus leaves", () => {
  mount();
  const next = screen.getByRole("button", { name: "Imagen siguiente" });
  // Pointer/programmatic focus must be safe too, not only :focus-visible.
  vi.spyOn(next, "matches").mockReturnValue(false);
  fireEvent.focus(next);
  advance(12000);
  active(1);
  fireEvent.blur(next, {
    relatedTarget: screen.getByRole("button", { name: "Mostrar imagen 2" }),
  });
  advance(12000);
  active(1);
  fireEvent.blur(next, { relatedTarget: null });
  advance(6000);
  active(2);
});

test("starts suspended when the document is already hidden", () => {
  vi.spyOn(document, "hidden", "get").mockReturnValue(true);
  mount();
  advance(12000);
  active(1);
});

test("reduced motion disables autoplay, but keeps manual arrows, dots and keys", () => {
  Object.assign(motion, { matches: true });
  mount();
  const resume = screen.getByRole("button", {
    name: "Reanudar carrusel",
  }) as HTMLButtonElement;
  expect(resume.disabled).toBe(true);
  advance(18000);
  active(1);
  fireEvent.click(screen.getByRole("button", { name: "Imagen anterior" }));
  active(3);
  fireEvent.click(screen.getByRole("button", { name: "Mostrar imagen 2" }));
  active(2);
  const keyboardControl = screen.getByRole("button", {
    name: "Imagen siguiente",
  });
  fireEvent.keyDown(keyboardControl, { key: "ArrowRight" });
  active(3);
  fireEvent.keyDown(keyboardControl, { key: "ArrowLeft" });
  active(2);
  advance(18000);
  active(2);
});

test("changing motion preferences cancels the timer without clearing explicit pause", () => {
  mount();
  advance(3000);
  act(() => {
    Object.assign(motion, { matches: true });
    motion.dispatchEvent(new Event("change"));
  });
  advance(12000);
  active(1);
  act(() => {
    Object.assign(motion, { matches: false });
    motion.dispatchEvent(new Event("change"));
  });
  advance(6000);
  active(2);
  fireEvent.click(screen.getByRole("button", { name: "Pausar carrusel" }));
  for (const matches of [true, false]) {
    act(() => {
      Object.assign(motion, { matches });
      motion.dispatchEvent(new Event("change"));
    });
  }
  advance(12000);
  active(2);
  expect(
    screen.getByRole("button", { name: "Reanudar carrusel" }),
  ).toBeTruthy();
});

test("visibility changes stop and restart a full interval", () => {
  mount();
  advance(3000);
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
  fireEvent(document, new Event("visibilitychange"));
  advance(12000);
  active(1);
  hidden.mockReturnValue(false);
  fireEvent(document, new Event("visibilitychange"));
  advance(5999);
  active(1);
  advance(1);
  active(2);
});

test("unmount removes the pending timer and media/visibility listeners", () => {
  const mediaRemove = vi.spyOn(motion, "removeEventListener");
  const visibilityRemove = vi.spyOn(document, "removeEventListener");
  const view = mount();
  expect(vi.getTimerCount()).toBe(1);
  view.unmount();
  expect(vi.getTimerCount()).toBe(0);
  expect(mediaRemove).toHaveBeenCalledWith("change", expect.any(Function));
  expect(visibilityRemove).toHaveBeenCalledWith(
    "visibilitychange",
    expect.any(Function),
  );
});

test("zero or one unique slide has no meaningless playback controls or timers", () => {
  const view = render(<HomeCarousel images={[]} />);
  expect(screen.queryByRole("region")).toBeNull();
  view.rerender(<HomeCarousel images={[images[0], images[0], ""]} />);
  fireEvent.load(screen.getByAltText("Colección Jham-or, ambiente 1"));
  expect(screen.queryByRole("button")).toBeNull();
  expect(vi.getTimerCount()).toBe(0);
});

test("shrinking the slide list clamps selection and cleans the timer", () => {
  const view = mount();
  fireEvent.click(screen.getByRole("button", { name: "Mostrar imagen 3" }));
  active(3);
  view.rerender(<HomeCarousel images={[images[0]]} />);
  expect(screen.getByRole("group", { name: "Imagen 1 de 1" })).toBeTruthy();
  expect(vi.getTimerCount()).toBe(0);
});
