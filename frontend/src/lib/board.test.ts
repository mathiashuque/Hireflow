import { describe, expect, it } from "vitest";
import { candidate } from "@/test/candidates";
import { mergeFresh, overlayPending, replaceSaved, stageAtPoint, type StageRect } from "./board";

describe("overlayPending", () => {
  it("shows pending candidates in their new stage and leaves the rest alone", () => {
    const a = candidate("a");
    const b = candidate("b", { stage: "Offer" });
    const result = overlayPending([a, b], { a: "Interview", gone: "Offer" });
    expect(result.map((c) => c.stage)).toEqual(["Interview", "Offer"]);
    expect(result[1]).toBe(b);
    expect(a.stage).toBe("Applied");
  });
});

describe("order", () => {
  // The API lists the latest change first.
  it("puts a moving candidate first, and keeps it there once saved", () => {
    const list = [candidate("a"), candidate("b"), candidate("c")];
    const ids = (items: { id: string }[]) => items.map((item) => item.id).join("");
    expect(ids(overlayPending(list, { c: "Offer" }))).toBe("cab");
    const saved = candidate("c", { stage: "Offer", version: "v2" });
    const after = replaceSaved(list, saved);
    expect(ids(after)).toBe("cab");
    expect(after[0]).toBe(saved);
  });

  it("does not bring back a candidate that is no longer on the board", () => {
    expect(replaceSaved([candidate("a")], candidate("z"))).toEqual([candidate("a")]);
  });
});

describe("stageAtPoint", () => {
  const rects: StageRect[] = [
    { stage: "Applied", left: 0, top: 100, right: 100, bottom: 300 },
    { stage: "Screening", left: 120, top: 100, right: 220, bottom: 300 },
  ];
  it.each([
    [50, 200, "Applied"],
    [120, 100, "Screening"],
    [110, 200, null],
    [50, 99, null],
    [500, 200, null],
  ])("at %i,%i finds %s", (x, y, expected) => {
    expect(stageAtPoint(x, y, rects)).toBe(expected);
  });
});

describe("mergeFresh", () => {
  it("keeps a saved move when an older reload arrives after it", () => {
    const saved = candidate("a", { stage: "Offer", version: "v2", updatedAt: "2026-01-02T00:00:00.5Z" });
    const [result] = mergeFresh([saved], [candidate("a", { updatedAt: "2026-01-02T00:00:00Z" })]);
    expect(result).toBe(saved);
  });

  it("otherwise takes the reload, including added and removed candidates", () => {
    const next = [candidate("a", { version: "v2", updatedAt: "2026-01-03T00:00:00Z" }), candidate("c")];
    expect(mergeFresh([candidate("a"), candidate("b")], next)).toEqual(next);
  });
});
