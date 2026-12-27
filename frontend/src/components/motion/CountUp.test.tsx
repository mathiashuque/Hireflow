import { waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { renderApp } from "@/test/render";
import { CountUp } from "./CountUp";

const spoken = (root: HTMLElement) => root.querySelector(".sr-only")?.textContent;
const visible = (root: HTMLElement) => root.querySelector("[aria-hidden]")?.textContent;

it("tells screen readers the final value from the start", () => {
  const { container } = renderApp(<CountUp value={42} />);
  expect(spoken(container)).toBe("42");
  expect(visible(container)).toBe("0");
});

it("counts up to the value, then to a new one", async () => {
  const { container, rerender } = renderApp(<CountUp value={3} />);
  await waitFor(() => expect(visible(container)).toBe("3"), { timeout: 2000 });
  rerender(<CountUp value={4} />);
  expect(spoken(container)).toBe("4");
  await waitFor(() => expect(visible(container)).toBe("4"), { timeout: 2000 });
});

it("shows the final value at once under reduced motion", () => {
  const { container } = renderApp(<CountUp value={1234} />, { reducedMotion: true });
  expect(visible(container)).toBe("1,234");
});
