// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { CatalogView } from "../src/components/catalog";
import publication from "./fixtures/home-publication.json";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
afterEach(cleanup);

const emptyState = () => within(document.querySelector<HTMLElement>(".empty")!);

test("an empty unfiltered catalog offers help instead of a failed search or a self-link", () => {
  render(<CatalogView cards={[]} cats={[]} />);
  expect(
    screen.getByRole("heading", { name: "Aún no hay muebles publicados" }),
  ).toBeTruthy();
  expect(
    emptyState()
      .getByRole("link", { name: "Contactar con Jham-or" })
      .getAttribute("href"),
  ).toBe("/contacto");
  expect(emptyState().queryByText(/no encontramos/i)).toBeNull();
  expect(
    emptyState()
      .getAllByRole("link")
      .map((link) => link.getAttribute("href")),
  ).not.toContain("/productos");
  expect(screen.queryByText(/^Página 1$/)).toBeNull();
});

test.each([{ q: "sin coincidencia" }, { category: "sin-coincidencia" }])(
  "an active query or category with no matches offers a reset (%j)",
  (filters) => {
    render(
      <CatalogView
        cards={publication.products}
        cats={publication.categories}
        {...filters}
      />,
    );
    expect(
      screen.getByRole("heading", {
        name: "No encontramos muebles con esos filtros",
      }),
    ).toBeTruthy();
    expect(
      emptyState()
        .getByRole("link", { name: "Quitar filtros" })
        .getAttribute("href"),
    ).toBe("/productos");
  },
);
