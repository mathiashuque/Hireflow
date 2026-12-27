"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { LayoutGroup } from "motion/react";
import { CANDIDATE_STAGES, type Candidate, type CandidateStage } from "@/lib/api/candidates";
import { stageAtPoint } from "@/lib/board";
import { useCandidateBoard } from "@/lib/useCandidateBoard";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { BoardCard } from "@/components/board/BoardCard";
import { BoardColumn } from "@/components/board/BoardColumn";
import { AnimatedStatus, StatusBanner } from "@/components/ui/StatusBanner";
import { useI18n } from "@/i18n/LocaleProvider";

/** Below this width the board scrolls sideways, which would clip a dragged card. */
const DRAG_QUERY = "(pointer: fine) and (min-width: 64rem)";

type CandidateBoardProps = {
  workspaceId: string;
  candidates: Candidate[];
  canManage: boolean;
  onSaved: (candidate: Candidate) => void;
  onStale: () => Promise<boolean>;
};

/** The hiring board. Cards move by dragging, or with the dropdown on touch and keyboard. */
export function CandidateBoard({ workspaceId, candidates, canManage, onSaved, onStale }: CandidateBoardProps) {
  const { dict } = useI18n();
  const board = useCandidateBoard({ workspaceId, candidates, onSaved, onStale });
  const canDrag = useMediaQuery(DRAG_QUERY) && canManage;
  const [target, setTarget] = useState<CandidateStage | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const refocusId = useRef<string | null>(null);

  // A card moved with the dropdown is rebuilt in its new column, which drops keyboard focus.
  useLayoutEffect(() => {
    if (refocusId.current && (!document.activeElement || document.activeElement === document.body)) {
      root.current?.querySelector<HTMLElement>(`[data-candidate-link="${refocusId.current}"]`)?.focus();
    }
  }, [board.candidates]);

  function stageUnder(event: MouseEvent | TouchEvent | PointerEvent): CandidateStage | null {
    if (!("clientX" in event) || !root.current) {
      return null;
    }
    const rects = [...root.current.querySelectorAll<HTMLElement>("[data-stage]")].map((column) => {
      const { left, top, right, bottom } = column.getBoundingClientRect();
      return { stage: column.dataset.stage as CandidateStage, left, top, right, bottom };
    });
    return stageAtPoint(event.clientX, event.clientY, rects);
  }

  function drop(candidate: Candidate, event: MouseEvent | TouchEvent | PointerEvent) {
    setTarget(null);
    // The browser can also end a drag by cancelling it; only a release is a drop.
    const stage = event.type === "pointerup" ? stageUnder(event) : null;
    if (stage) {
      void board.move(candidate, stage);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <p role="status" className="sr-only">
        {board.announcement}
      </p>
      {/* Stays in view below the header when the moved card is far down the board. */}
      <div className="sticky top-16 z-20 empty:hidden">
        <AnimatedStatus id={board.notice?.text ?? null}>
          {board.notice ? (
            <StatusBanner tone={board.notice.tone} role="alert">
              {board.notice.text}
            </StatusBanner>
          ) : null}
        </AnimatedStatus>
      </div>

      <LayoutGroup>
        <div
          ref={root}
          role="group"
          aria-label={dict.a11y.pipelineBoard}
          onPointerDown={() => {
            refocusId.current = null;
          }}
          className="relative flex gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-5 lg:overflow-visible"
        >
          {CANDIDATE_STAGES.map((stage) => {
            const cards = board.candidates.filter((candidate) => candidate.stage === stage);
            return (
              <BoardColumn key={stage} stage={stage} count={cards.length} isTarget={target === stage}>
                {cards.map((candidate) => {
                  const isSaving = candidate.id in board.pending;
                  return (
                    <BoardCard
                      key={candidate.id}
                      candidate={candidate}
                      canManage={canManage}
                      draggable={canDrag && !isSaving}
                      isSaving={isSaving}
                      onDrag={(event) => setTarget(stageUnder(event))}
                      onDragEnd={(event) => drop(candidate, event)}
                      onMove={async (next) => {
                        refocusId.current = candidate.id;
                        await board.move(candidate, next);
                      }}
                    />
                  );
                })}
              </BoardColumn>
            );
          })}
        </div>
      </LayoutGroup>
    </div>
  );
}
