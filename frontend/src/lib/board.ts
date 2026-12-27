import type { Candidate, CandidateStage } from "@/lib/api/candidates";

/** Moves that were shown but not yet confirmed by the server, by candidate id. */
export type PendingMoves = Readonly<Record<string, CandidateStage>>;

/** A column's place on screen, in viewport pixels. */
export type StageRect = { stage: CandidateStage; left: number; top: number; right: number; bottom: number };

/**
 * The board as shown: server data with unconfirmed moves laid over it. Moving candidates come
 * first, because the API lists the latest change first.
 */
export function overlayPending(candidates: Candidate[], pending: PendingMoves): Candidate[] {
  const moving = candidates
    .filter((candidate) => candidate.id in pending)
    .map((candidate) => ({ ...candidate, stage: pending[candidate.id] }));
  return [...moving, ...candidates.filter((candidate) => !(candidate.id in pending))];
}

/** Puts a saved candidate in the list, first like the API does. */
export function replaceSaved(candidates: Candidate[], saved: Candidate): Candidate[] {
  const others = candidates.filter((candidate) => candidate.id !== saved.id);
  return others.length === candidates.length ? candidates : [saved, ...others];
}

/** The column under a point, or `null` between or outside columns. */
export function stageAtPoint(x: number, y: number, rects: StageRect[]): CandidateStage | null {
  const hit = rects.find((rect) => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom);
  return hit?.stage ?? null;
}

/**
 * Takes a reloaded list, but keeps any candidate already known in a newer state: a reload
 * that started before a move was saved can finish after it.
 */
export function mergeFresh(previous: Candidate[], next: Candidate[]): Candidate[] {
  const known = new Map(previous.map((candidate) => [candidate.id, candidate]));
  return next.map((candidate) => {
    const current = known.get(candidate.id);
    return current && Date.parse(current.updatedAt) > Date.parse(candidate.updatedAt) ? current : candidate;
  });
}

type Reloadable = { status: string; candidates?: Candidate[] };

/**
 * The page state after a background reload: a failed one keeps the loaded board on screen,
 * and a slow one never brings back a stage that a later save has already changed.
 */
export function applyReload<S extends Reloadable>(current: S, next: S): S {
  if (current.status !== "ready") {
    return next;
  }
  if (next.status === "ready") {
    return { ...next, candidates: mergeFresh(current.candidates ?? [], next.candidates ?? []) };
  }
  return next.status === "not-found" ? next : current;
}
