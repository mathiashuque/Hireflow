import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

/** Node 25+ defines its own `localStorage` global, which hides the jsdom one. */
class MemoryStorage implements Storage {
  private items = new Map<string, string>();
  get length() {
    return this.items.size;
  }
  clear() {
    this.items.clear();
  }
  getItem(key: string) {
    return this.items.get(key) ?? null;
  }
  key(index: number) {
    return [...this.items.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.items.delete(key);
  }
  setItem(key: string, value: string) {
    this.items.set(key, String(value));
  }
}

Object.defineProperty(window, "localStorage", { configurable: true, value: new MemoryStorage() });

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});
