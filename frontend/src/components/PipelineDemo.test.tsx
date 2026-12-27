import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { renderApp } from "@/test/render";
import { PipelineDemo } from "./PipelineDemo";

function stubBrowser({ reducedMotion }: { reducedMotion: boolean }) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reducedMotion && query.includes("prefers-reduced-motion"),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private report: (entries: object[]) => void) {}
      observe(target: Element) {
        this.report([{ target, isIntersecting: true }]);
      }
      unobserve() {}
      disconnect() {}
    },
  );
}

const frame = () =>
  [...document.querySelectorAll("[data-demo-stage]")].map((column) => column.querySelectorAll("li").length).join("");
const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("moves cards until it is paused, and again when played", async () => {
  stubBrowser({ reducedMotion: false });
  renderApp(<PipelineDemo />);
  const start = frame();
  await wait(1700);
  const moved = frame();
  expect(moved).not.toBe(start);

  fireEvent.click(screen.getByRole("button", { name: "Pause animation" }));
  await wait(10_000);
  expect(frame()).toBe(moved);

  fireEvent.click(screen.getByRole("button", { name: "Play animation" }));
  await wait(1700);
  expect(frame()).not.toBe(moved);
});

it("is a still picture under reduced motion", async () => {
  stubBrowser({ reducedMotion: true });
  renderApp(<PipelineDemo />, { reducedMotion: true });
  const start = frame();
  await wait(10_000);
  expect(frame()).toBe(start);
  expect(screen.queryByRole("button")).toBeNull();
});
