import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import { ThemeToggle } from "./ThemeToggle";

const renderToggle = () =>
  render(
    <LocaleProvider locale="en">
      <ThemeToggle />
    </LocaleProvider>,
  );

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  delete document.documentElement.dataset.theme;
});

it("switches a light system to dark and remembers it", () => {
  renderToggle();
  fireEvent.click(screen.getByRole("button", { name: "Switch to dark theme" }));
  expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  expect(screen.getByRole("button", { name: "Switch to light theme" })).toBeDefined();
});

it("restores the theme when a language switch recreated the page root", () => {
  window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
  renderToggle();
  expect(document.documentElement.dataset.theme).toBe("dark");
});
