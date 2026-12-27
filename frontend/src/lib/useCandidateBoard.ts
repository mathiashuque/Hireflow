"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { ApiError, ApiUnavailableError } from "@/lib/api/client";
import {
  isConcurrencyConflict,
  isNoOpStageConflict,
  moveCandidateStage,
  type Candidate,
  type CandidateStage,
} from "@/lib/api/candidates";
import { overlayPending, type PendingMoves } from "@/lib/board";
import { useI18n } from "@/i18n/LocaleProvider";
import { candidateStageLabel } from "@/i18n/enumLabels";

export type MoveResult = "moved" | "ignored" | "failed";
export type BoardNotice = { tone: "warning" | "danger"; text: string };

type CandidateBoardArgs = {
  workspaceId: string;
  /** The server's version of the board. */
  candidates: Candidate[];
  /** Replace this candidate in the server data; it carries the version the next move needs. */
  onSaved: (candidate: Candidate) => void;
  /** The server data is out of date: reload it, and say whether that worked. */
  onStale: () => Promise<boolean>;
};

/**
 * Moves candidates before the server confirms. Unconfirmed moves are kept apart from the
 * server data, so a refused move undoes itself by being forgotten.
 */
export function useCandidateBoard({ workspaceId, candidates, onSaved, onStale }: CandidateBoardArgs) {
  const { dict } = useI18n();
  const [pending, setPending] = useState<PendingMoves>({});
  const [notice, setNotice] = useState<BoardNotice | null>(null);
  const [announcement, setAnnouncement] = useState("");
  // Checked at once, unlike state, so two quick moves of one candidate cannot both start.
  const saving = useRef(new Set<string>());

  const move = useCallback(
    async (candidate: Candidate, target: CandidateStage): Promise<MoveResult> => {
      if (candidate.stage === target || saving.current.has(candidate.id)) {
        return "ignored";
      }

      const settle = () => {
        saving.current.delete(candidate.id);
        setPending((current) => Object.fromEntries(Object.entries(current).filter(([id]) => id !== candidate.id)));
      };

      saving.current.add(candidate.id);
      setPending((current) => ({ ...current, [candidate.id]: target }));
      setNotice(null);

      try {
        const saved = await moveCandidateStage(workspaceId, candidate.id, {
          stage: target,
          version: candidate.version,
        });
        // Same update as onSaved, so the card never shows its old stage in between.
        settle();
        onSaved(saved);
        setAnnouncement(dict.jobs.moveAnnouncement(candidate.name, candidateStageLabel(dict, target)));
        return "moved";
      } catch (error) {
        settle();
        if (isConcurrencyConflict(error)) {
          const refreshed = await onStale();
          const text = refreshed ? dict.jobs.moveNotice : dict.jobs.moveNoticeNotRefreshed;
          setNotice({ tone: "warning", text: text(candidate.name) });
        } else if (isNoOpStageConflict(error)) {
          setNotice({ tone: "warning", text: dict.jobs.moveCandidateAlreadyInStage });
          void onStale();
        } else if (error instanceof ApiUnavailableError) {
          setNotice({ tone: "danger", text: dict.common.apiUnavailable });
        } else if (error instanceof ApiError && error.status === 403) {
          setNotice({ tone: "danger", text: dict.jobs.movePermissionDenied });
        } else {
          setNotice({ tone: "danger", text: dict.jobs.moveFailed });
        }
        return "failed";
      }
    },
    [workspaceId, onSaved, onStale, dict],
  );

  const shown = useMemo(() => overlayPending(candidates, pending), [candidates, pending]);

  return { candidates: shown, pending, notice, announcement, move };
}
