import type { CandidateStage } from "@/lib/api/candidates";

export const DEMO_STAGES = ["Applied", "Screening", "Interview", "Offer"] as const satisfies readonly CandidateStage[];
export type DemoStage = (typeof DEMO_STAGES)[number];

/** Where each card starts, as an index into `DEMO_STAGES`. */
const START: Record<string, number> = { a: 2, b: 1, c: 1, d: 0, e: 0 };

/** One card moves one stage forward per entry. */
const MOVES = ["a", "d", "b", "e", "b", "c", "d", "c"];

/** Frames in one round; the next one starts over. */
export const DEMO_STEPS = MOVES.length + 1;

/** Card ids per stage at a step of the landing page demo. Pure, so any step can be drawn. */
export function demoFrame(step: number): Record<DemoStage, string[]> {
  const position = { ...START };
  for (const id of MOVES.slice(0, step % DEMO_STEPS)) {
    position[id] += 1;
  }
  const at = (index: number) => Object.keys(position).filter((id) => position[id] === index);
  return { Applied: at(0), Screening: at(1), Interview: at(2), Offer: at(3) };
}
