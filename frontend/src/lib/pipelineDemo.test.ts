import { describe, expect, it } from "vitest";
import { DEMO_STAGES, DEMO_STEPS, demoFrame } from "./pipelineDemo";

const position = (step: number) => {
  const frame = demoFrame(step);
  return Object.fromEntries(DEMO_STAGES.flatMap((stage, index) => frame[stage].map((id) => [id, index])));
};

describe("demoFrame", () => {
  it("always shows the same five cards, once each", () => {
    for (let step = 0; step < DEMO_STEPS; step++) {
      const ids = DEMO_STAGES.flatMap((stage) => demoFrame(step)[stage]);
      expect([...ids].sort()).toEqual(["a", "b", "c", "d", "e"]);
    }
  });

  it("moves exactly one card one stage forward per step", () => {
    for (let step = 1; step < DEMO_STEPS; step++) {
      const before = position(step - 1);
      const after = position(step);
      const moved = Object.keys(after).filter((id) => after[id] !== before[id]);
      expect(moved).toHaveLength(1);
      expect(after[moved[0]] - before[moved[0]]).toBe(1);
    }
  });

  it("starts over after the last step", () => {
    expect(demoFrame(DEMO_STEPS)).toEqual(demoFrame(0));
  });
});
