"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import type { Candidate, CandidateStage } from "@/lib/api/candidates";
import { CandidateStageMoveControl } from "@/components/CandidateStageMoveControl";
import { springTransition } from "@/lib/motion";
import { useI18n } from "@/i18n/LocaleProvider";

type DragPoint = MouseEvent | TouchEvent | PointerEvent;

type BoardCardProps = {
  candidate: Candidate;
  canManage: boolean;
  draggable: boolean;
  isSaving: boolean;
  onDrag: (event: DragPoint) => void;
  onDragEnd: (event: DragPoint) => void;
  onMove: (target: CandidateStage) => Promise<void>;
};

export function BoardCard({ candidate, canManage, draggable, isSaving, onDrag, onDragEnd, onMove }: BoardCardProps) {
  const { dict, href } = useI18n();
  const wasDragged = useRef(false);

  return (
    <motion.li
      layout
      layoutId={candidate.id}
      transition={springTransition}
      drag={draggable}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.03, zIndex: 30, boxShadow: "var(--shadow-float)" }}
      onDragStart={() => {
        wasDragged.current = true;
      }}
      onDrag={onDrag}
      onDragEnd={(event) => {
        onDragEnd(event);
        // That click arrives with the release, so later ones are real.
        setTimeout(() => {
          wasDragged.current = false;
        });
      }}
      onPointerDownCapture={() => {
        wasDragged.current = false;
      }}
      // The click that ends a drag must not open the candidate. Keyboard clicks have no detail count.
      onClickCapture={(event) => {
        if (wasDragged.current && event.detail > 0) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
      aria-busy={isSaving}
      className={`relative rounded-lg border border-border bg-surface p-3 transition-opacity ${
        draggable ? "cursor-grab select-none active:cursor-grabbing" : ""
      } ${isSaving ? "opacity-60" : ""}`}
    >
      <Link
        href={href(`/workspaces/${candidate.workspaceId}/candidates/${candidate.id}`)}
        draggable={false}
        data-candidate-link={candidate.id}
        className="block text-sm font-medium break-words text-text-primary hover:text-brand"
      >
        {candidate.name}
      </Link>
      {canManage ? (
        <div className="mt-2">
          <CandidateStageMoveControl
            currentStage={candidate.stage}
            disabled={isSaving}
            labelPrefix={dict.candidates.movePrefix(candidate.name)}
            onMove={onMove}
          />
        </div>
      ) : null}
    </motion.li>
  );
}
