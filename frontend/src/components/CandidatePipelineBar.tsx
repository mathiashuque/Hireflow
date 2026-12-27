"use client";

import { motion } from "motion/react";
import { CANDIDATE_STAGES, type CandidateStage } from "@/lib/api/candidates";
import type { CandidateStageCounts } from "@/lib/api/overview";
import { growTransition } from "@/lib/motion";
import { STAGE_STYLES } from "@/lib/stageStyles";
import { candidateStageLabel } from "@/i18n/enumLabels";
import { useI18n } from "@/i18n/LocaleProvider";
import type { Dictionary } from "@/i18n/dictionaries";

const STAGE_KEYS: Record<CandidateStage, keyof CandidateStageCounts> = {
  Applied: "applied",
  Screening: "screening",
  Interview: "interview",
  Offer: "offer",
  Rejected: "rejected",
};

function stageMeta(dict: Dictionary) {
  return CANDIDATE_STAGES.map((stage) => ({
    key: STAGE_KEYS[stage],
    label: candidateStageLabel(dict, stage),
    fill: STAGE_STYLES[stage].fill,
  }));
}

type CandidatePipelineBarProps = {
  total: number;
  counts: CandidateStageCounts;
  size?: "md" | "sm";
};

/**
 * A segmented, proportional candidate-pipeline visualization plus a semantic legend of
 * exact counts. The bar itself is decorative (aria-hidden); the legend list is the
 * accessible, color-independent source of truth and remains meaningful on its own.
 * Guards the zero-total case explicitly rather than producing NaN/misleading widths.
 */
export function CandidatePipelineBar({ total, counts, size = "md" }: CandidatePipelineBarProps) {
  const { dict } = useI18n();
  const meta = stageMeta(dict);
  const barHeight = size === "md" ? "h-2.5" : "h-1.5";
  const legendTextSize = size === "md" ? "text-xs" : "text-[11px]";
  const legendGap = size === "md" ? "gap-x-4 gap-y-1.5" : "gap-x-3 gap-y-1";

  return (
    <div>
      <div aria-hidden="true" className={`flex w-full overflow-hidden rounded-full bg-surface-muted ${barHeight}`}>
        {total > 0
          ? meta.map((item, index) => {
              const value = counts[item.key];
              if (value <= 0) {
                return null;
              }
              const width = (value / total) * 100;
              return (
                <motion.div
                  key={item.key}
                  className={`origin-left ${item.fill}`}
                  style={{ width: `${width}%` }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={growTransition(index)}
                />
              );
            })
          : null}
      </div>

      {size === "md" && total === 0 ? (
        <p className="mt-2 text-xs text-text-muted">{dict.workspaces.noCandidatesInPipeline}</p>
      ) : null}

      <ul className={`mt-2 flex flex-wrap ${legendGap} ${legendTextSize} text-text-secondary`}>
        {meta.map((item) => (
          <li key={item.key} className="flex items-center gap-1.5">
            <span aria-hidden="true" className={`h-2 w-2 rounded-full ${item.fill}`} />
            <span>
              {item.label}: <span className="font-medium text-text-primary">{counts[item.key]}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
