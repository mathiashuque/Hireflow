import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  THEME_STORAGE_KEY,
  applyStoredTheme,
  readStoredTheme,
  resolveTheme,
  setTheme,
  subscribeTheme,
  themeInitScript,
} from "./theme";

const html = document.documentElement;

function systemPrefers(theme: "light" | "dark") {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes(theme),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

function blockStorage() {
  const blocked = () => {
    throw new DOMException("blocked", "SecurityError");
  };
  vi.spyOn(window.localStorage, "getItem").mockImplementation(blocked);
  vi.spyOn(window.localStorage, "setItem").mockImplementation(blocked);
}

beforeEach(() => systemPrefers("light"));
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete html.dataset.theme;
});

describe("stored theme", () => {
  it("ignores a value that is not a theme", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "purple");
    expect(readStoredTheme()).toBeNull();
  });

  it("reads as missing when storage is blocked", () => {
    blockStorage();
    expect(readStoredTheme()).toBeNull();
  });
});

describe("resolveTheme", () => {
  it("follows the system when nothing is stored", () => {
    systemPrefers("dark");
    expect(resolveTheme()).toBe("dark");
  });

  it("prefers the stored choice over the system", () => {
    systemPrefers("dark");
    window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    expect(resolveTheme()).toBe("light");
  });
});

describe("setTheme", () => {
  it("applies, stores and announces the choice", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeTheme(listener);
    setTheme("dark");
    expect(html.dataset.theme).toBe("dark");
    expect(readStoredTheme()).toBe("dark");
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    setTheme("light");
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("still switches for this visit when storage is blocked", () => {
    blockStorage();
    setTheme("dark");
    expect(html.dataset.theme).toBe("dark");
    expect(resolveTheme()).toBe("dark");
    delete html.dataset.theme;
    applyStoredTheme();
    expect(html.dataset.theme).toBe("dark");
  });
});

describe("before first paint", () => {
  const run = () => new Function(themeInitScript)();

  it("sets a stored theme", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    run();
    expect(html.dataset.theme).toBe("dark");
  });

  it("leaves the system theme alone for an invalid value or blocked storage", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "purple");
    run();
    expect(html.dataset.theme).toBeUndefined();
    blockStorage();
    expect(run).not.toThrow();
  });
});
