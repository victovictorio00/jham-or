// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { StoreHeader } from "../src/components/store-navigation";

const route = vi.hoisted(() => ({ path: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.path }));
vi.mock("next/link", () => ({
  default: ({ prefetch: _prefetch, ...props }: React.ComponentProps<"a"> & { prefetch?: boolean }) => <a {...props} />,
}));
vi.mock("next/image", () => ({ default: (props: React.ComponentProps<"img">) => <img {...props} /> }));
afterEach(cleanup);
const groups = [{ slug: "coleccion", name: "Colección", href: "/productos", products: [] }];
function mount() {
  return render(<><StoreHeader brand="Jham-or" groups={groups} count={0} /><button>Fuera</button></>);
}
function focus(element: HTMLElement) {
  act(() => element.focus());
}

test("Escape returns keyboard focus to the mobile menu without a preview", () => {
  mount();
  const menu = screen.getByRole("button", { name: "Abrir menú" });
  focus(menu);
  fireEvent.click(menu);
  focus(screen.getByRole("link", { name: "Nuestra esencia" }));
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(menu.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(menu);
});

test("Escape returns to the mobile menu even when a preview was opened by keyboard", () => {
  mount();
  const menu = screen.getByRole("button", { name: "Abrir menú" });
  focus(menu);
  fireEvent.click(menu);
  focus(screen.getByRole("link", { name: "Colección" }));
  expect(screen.getByLabelText("Accesos rápidos: Colección")).toBeTruthy();
  focus(screen.getByRole("button", { name: "Cerrar accesos rápidos" }));
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(menu.getAttribute("aria-expanded")).toBe("false");
  expect(screen.queryByLabelText("Accesos rápidos: Colección")).toBeNull();
  expect(document.activeElement).toBe(menu);
});

test("desktop Escape restores the corresponding preview control", () => {
  mount();
  focus(screen.getByRole("link", { name: "Colección" }));
  focus(screen.getByRole("button", { name: "Cerrar accesos rápidos" }));
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(screen.queryByLabelText("Accesos rápidos: Colección")).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Mostrar productos de Colección" }));
});

test("Escape after resizing to desktop restores the active preview, not the hidden menu", () => {
  mount();
  const menu = screen.getByRole("button", { name: "Abrir menú" });
  fireEvent.click(menu);
  focus(screen.getByRole("link", { name: "Colección" }));
  focus(screen.getByRole("button", { name: "Cerrar accesos rápidos" }));
  menu.style.display = "none";
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(screen.queryByLabelText("Accesos rápidos: Colección")).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Mostrar productos de Colección" }));
});

test.each(["mouse", "touch"])("outside %s pointer closes without stealing focus", (pointerType) => {
  mount();
  const menu = screen.getByRole("button", { name: "Abrir menú" });
  fireEvent.click(menu);
  focus(screen.getByRole("link", { name: "Colección" }));
  const outside = screen.getByRole("button", { name: "Fuera" });
  focus(outside);
  fireEvent.pointerDown(outside, { pointerType });
  expect(menu.getAttribute("aria-expanded")).toBe("false");
  expect(screen.queryByLabelText("Accesos rápidos: Colección")).toBeNull();
  expect(document.activeElement).toBe(outside);
  fireEvent.keyDown(outside, { key: "Escape" });
  expect(document.activeElement).toBe(outside);
});

test("navigation links still close the menu without restoring focus", () => {
  mount();
  const menu = screen.getByRole("button", { name: "Abrir menú" });
  fireEvent.click(menu);
  const link = screen.getByRole("link", { name: "Nuestra esencia" });
  focus(link);
  link.addEventListener("click", (event) => event.preventDefault());
  fireEvent.click(link);
  expect(menu.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(link);
});

test("pathname changes close the menu without stealing focus", () => {
  const view = mount();
  fireEvent.click(screen.getByRole("button", { name: "Abrir menú" }));
  const outside = screen.getByRole("button", { name: "Fuera" });
  focus(outside);
  route.path = "/productos";
  view.rerender(<><StoreHeader brand="Jham-or" groups={groups} count={0} /><button>Fuera</button></>);
  expect(screen.getByRole("button", { name: "Abrir menú" }).getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(outside);
  route.path = "/";
});
