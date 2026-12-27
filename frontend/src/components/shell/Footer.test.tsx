import { screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { renderApp } from "@/test/render";
import { Footer } from "./Footer";

it("credits the author with a link that opens beside the app", () => {
  renderApp(<Footer variant="app" />);
  const link = screen.getByRole("link", { name: /^Built by mathiashuque\.dev$/ });
  expect(link.getAttribute("href")).toBe("https://mathiashuque.dev");
  expect(link.getAttribute("target")).toBe("_blank");
  expect(link.getAttribute("rel")).toContain("noopener");
});
