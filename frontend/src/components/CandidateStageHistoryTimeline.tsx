"use client";

import { motion } from "motion/react";
import type { CandidateStageHistoryEntry } from "@/lib/api/candidates";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { EmptyState } from "@/components/ui/EmptyState";
import { CandidateStageBadge } from "@/components/CandidateStageBadge";
import { STAGE_STYLES } from "@/lib/stageStyles";
import { useI18n } from "@/i18n/LocaleProvider";

export function CandidateStageHistoryTimeline({ history }: { history: CandidateStageHistoryEntry[] }) {
  const { dict, formatDateTime } = useI18n();

  if (history.length === 0) {
    return <EmptyState title={dict.candidates.noStageChanges} />;
  }

  return (
    <motion.ol initial="hidden" animate="show" variants={staggerContainer} className="ml-1 flex flex-col gap-6 border-l border-border pl-5">
      {history.map((entry) => (
        <motion.li
          key={entry.id}
          variants={staggerItem}
          className="relative"
        >
          <span
            aria-hidden
            className={`absolute top-1.5 -left-[25px] size-2 rounded-full ${STAGE_STYLES[entry.newStage].fill}`}
          />
          <p className="flex flex-wrap items-center gap-2 text-sm text-text-muted">
            <CandidateStageBadge stage={entry.previousStage} />
            {" → "}
            <CandidateStageBadge stage={entry.newStage} />
          </p>
          <p className="mt-1 text-xs text-text-muted">
            {entry.changedByDisplayName ?? dict.common.formerMember} · {formatDateTime(entry.changedAt)}
          </p>
        </motion.li>
      ))}
    </motion.ol>
  );
}
