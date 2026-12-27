import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { moveCandidateStage, type Candidate, type CandidateStage } from "@/lib/api/candidates";
import { candidate } from "@/test/candidates";
import { renderApp } from "@/test/render";
import { CandidateBoard } from "./CandidateBoard";

vi.mock("@/lib/api/candidates", async (original) => ({
  ...(await original<typeof import("@/lib/api/candidates")>()),
  moveCandidateStage: vi.fn(),
}));
const request = vi.mocked(moveCandidateStage);

const STAGES: CandidateStage[] = ["Applied", "Screening", "Interview", "Offer", "Rejected"];

function Harness({ canManage }: { canManage: boolean }) {
  const [candidates, setCandidates] = useState<Candidate[]>([candidate("a"), candidate("b", { stage: "Offer" })]);
  return (
    <CandidateBoard
      workspaceId="w1"
      candidates={candidates}
      canManage={canManage}
      onSaved={(saved) => setCandidates((list) => list.map((c) => (c.id === saved.id ? saved : c)))}
      onStale={() => {}}
    />
  );
}

const card = (name: string) => screen.getByRole("link", { name }).closest("li")!;
const column = (stage: string) => screen.getByRole("region", { name: new RegExp(`^${stage},`) });

async function frames() {
  await act(() => new Promise((resolve) => setTimeout(resolve, 60)));
}

/** Columns are 100px wide with 20px gaps: Applied 0-100, Screening 120-220, and so on. */
async function drag(from: HTMLElement, toX: number, release: "pointerUp" | "pointerCancel" = "pointerUp") {
  const at = (x: number) => ({ clientX: x, clientY: 50, button: 0, isPrimary: true, pointerId: 1, buttons: 1 });
  fireEvent.pointerDown(from, at(50));
  await frames();
  fireEvent.pointerMove(window, at(70));
  await frames();
  fireEvent.pointerMove(window, at(toX));
  await frames();
  fireEvent[release](window, at(toX));
  await frames();
}

beforeEach(() => {
  request.mockReset();
  request.mockImplementation(async (_, id, { stage }) => candidate(id, { stage, version: "v2" }));
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("pointer: fine"),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const index = STAGES.indexOf(this.getAttribute("data-stage") as CandidateStage);
    return index < 0 ? new DOMRect(0, 0, 10, 10) : new DOMRect(index * 120, 0, 100, 400);
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("dragging", () => {
  it("moves a card to the column it is dropped on", async () => {
    renderApp(<Harness canManage />);
    await drag(card("Candidate a"), 290);
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith("w1", "a", { stage: "Interview", version: "v1" });
    expect(within(column("Interview")).getByText("Candidate a")).toBeDefined();
  });

  it("does nothing when dropped between columns", async () => {
    renderApp(<Harness canManage />);
    await drag(card("Candidate a"), 110);
    expect(request).not.toHaveBeenCalled();
  });

  it("does nothing when the browser cancels the drag over a column", async () => {
    renderApp(<Harness canManage />);
    await drag(card("Candidate a"), 290, "pointerCancel");
    expect(request).not.toHaveBeenCalled();
  });

  it("is not offered with read-only access", async () => {
    renderApp(<Harness canManage={false} />);
    expect(screen.queryByRole("combobox")).toBeNull();
    await drag(card("Candidate a"), 290);
    expect(request).not.toHaveBeenCalled();
  });
});

describe("moving with the dropdown", () => {
  it("keeps focus on the card and announces the move", async () => {
    renderApp(<Harness canManage />);
    const from = within(card("Candidate a"));
    fireEvent.change(from.getByRole("combobox"), { target: { value: "Screening" } });
    const button = from.getByRole("button", { name: "Move" });
    button.focus();
    fireEvent.click(button);
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Candidate a moved to Screening."));
    expect(document.activeElement).toBe(within(column("Screening")).getByRole("link", { name: "Candidate a" }));
  });
});
