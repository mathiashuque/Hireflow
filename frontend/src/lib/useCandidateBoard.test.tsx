import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { en } from "@/i18n/dictionaries/en";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { ApiError, ApiUnavailableError } from "@/lib/api/client";
import { moveCandidateStage, type Candidate } from "@/lib/api/candidates";
import { candidate } from "@/test/candidates";
import { useCandidateBoard } from "./useCandidateBoard";

vi.mock("@/lib/api/candidates", async (original) => ({
  ...(await original<typeof import("@/lib/api/candidates")>()),
  moveCandidateStage: vi.fn(),
}));
const request = vi.mocked(moveCandidateStage);

function deferred() {
  let resolve!: (value: Candidate) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<Candidate>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const a = candidate("a");
const b = candidate("b");

function setup(candidates: Candidate[] = [a, b]) {
  const onSaved = vi.fn();
  const onStale = vi.fn(async () => true);
  const hook = renderHook(
    (props: { candidates: Candidate[] }) =>
      useCandidateBoard({ workspaceId: "w1", candidates: props.candidates, onSaved, onStale }),
    {
      initialProps: { candidates },
      wrapper: ({ children }) => <LocaleProvider locale="en">{children}</LocaleProvider>,
    },
  );
  const stages = () => Object.fromEntries(hook.result.current.candidates.map((c) => [c.id, c.stage]));
  return { ...hook, onSaved, onStale, stages };
}

beforeEach(() => {
  request.mockReset();
});

describe("a move", () => {
  it("shows at once, then hands over the saved candidate", async () => {
    const save = deferred();
    request.mockReturnValue(save.promise);
    const { result, stages, onSaved } = setup();

    let outcome!: Promise<string>;
    act(() => {
      outcome = result.current.move(a, "Interview");
    });
    expect(stages()).toEqual({ a: "Interview", b: "Applied" });
    expect(result.current.pending).toEqual({ a: "Interview" });
    expect(request).toHaveBeenCalledWith("w1", "a", { stage: "Interview", version: "v1" });

    const saved = candidate("a", { stage: "Interview", version: "v2" });
    await act(async () => save.resolve(saved));
    expect(await outcome).toBe("moved");
    expect(onSaved).toHaveBeenCalledWith(saved);
    expect(result.current.pending).toEqual({});
    expect(result.current.announcement).toBe("Candidate a moved to Interview.");
  });

  it("is ignored for the same stage or while that candidate is still saving", async () => {
    request.mockReturnValue(deferred().promise);
    const { result } = setup();
    await act(async () => expect(await result.current.move(a, "Applied")).toBe("ignored"));
    expect(request).not.toHaveBeenCalled();
    await act(async () => {
      void result.current.move(a, "Offer");
      expect(await result.current.move(a, "Rejected")).toBe("ignored");
    });
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("survives a reload that arrives while it is saving", () => {
    request.mockReturnValue(deferred().promise);
    const { result, rerender, stages } = setup();
    act(() => void result.current.move(a, "Offer"));
    rerender({ candidates: [candidate("a"), candidate("b")] });
    expect(stages().a).toBe("Offer");
  });

  it("does not disturb another one that finishes in a different order", async () => {
    const first = deferred();
    const second = deferred();
    request.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    const { result, rerender, stages } = setup();
    act(() => {
      void result.current.move(a, "Offer");
      void result.current.move(b, "Screening");
    });
    const savedB = candidate("b", { stage: "Screening" });
    await act(async () => second.resolve(savedB));
    rerender({ candidates: [a, savedB] });
    expect(stages()).toEqual({ a: "Offer", b: "Screening" });
    const savedA = candidate("a", { stage: "Offer" });
    await act(async () => first.resolve(savedA));
    rerender({ candidates: [savedA, savedB] });
    expect(stages()).toEqual({ a: "Offer", b: "Screening" });
  });
});

describe("a move that fails", () => {
  it("does not claim the board was refreshed when the reload failed", async () => {
    request.mockRejectedValue(new ApiError(409, "x", { code: "stale_version" }));
    const { result, onStale } = setup();
    onStale.mockResolvedValue(false);
    await act(async () => void (await result.current.move(a, "Offer")));
    expect(result.current.notice).toEqual({ tone: "warning", text: en.jobs.moveNoticeNotRefreshed(a.name) });
  });

  it.each([
    ["unreachable API", new ApiUnavailableError(), en.common.apiUnavailable, "danger", false],
    ["no permission", new ApiError(403, "x"), en.jobs.movePermissionDenied, "danger", false],
    ["other errors", new ApiError(500, "x"), en.jobs.moveFailed, "danger", false],
    ["a change by someone else", new ApiError(409, "x", { code: "stale_version" }), en.jobs.moveNotice(a.name), "warning", true],
    ["already there", new ApiError(409, "x", { code: "no_op_stage_move" }), en.jobs.moveCandidateAlreadyInStage, "warning", true],
  ])("goes back and explains: %s", async (_, error, text, tone, reloads) => {
    request.mockRejectedValue(error);
    const { result, stages, onSaved, onStale } = setup();
    await act(async () => expect(await result.current.move(a, "Offer")).toBe("failed"));
    expect(stages().a).toBe("Applied");
    expect(result.current.notice).toEqual({ tone, text });
    expect(onSaved).not.toHaveBeenCalled();
    expect(onStale).toHaveBeenCalledTimes(reloads ? 1 : 0);
  });

  it("clears its message when the next move starts", async () => {
    request.mockRejectedValueOnce(new ApiError(500, "x")).mockReturnValueOnce(deferred().promise);
    const { result } = setup();
    await act(async () => void (await result.current.move(a, "Offer")));
    act(() => void result.current.move(a, "Offer"));
    expect(result.current.notice).toBeNull();
  });
});
