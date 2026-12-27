"use client";

import type { CandidateStage } from "@/lib/api/candidates";
import { CountUp } from "@/components/motion/CountUp";
import { STAGE_STYLES } from "@/lib/stageStyles";
import { useI18n } from "@/i18n/LocaleProvider";
import { candidateStageLabel } from "@/i18n/enumLabels";

type BoardColumnProps = {
  stage: CandidateStage;
  count: number;
  /** A dragged card is above this column. */
  isTarget: boolean;
  children: React.ReactNode;
};

/** One stage: a colored line, its name and count, and its cards. `data-stage` marks the drop area. */
export function BoardColumn({ stage, count, isTarget, children }: BoardColumnProps) {
  const { dict } = useI18n();
  const label = candidateStageLabel(dict, stage);

  return (
    <section
      aria-label={dict.jobs.stageColumnLabel(label, count)}
      data-stage={stage}
      className={`flex min-h-64 w-64 shrink-0 flex-col rounded-xl transition-colors duration-200 lg:w-auto lg:min-w-0 ${
        isTarget ? STAGE_STYLES[stage].badge : ""
      }`}
    >
      <div aria-hidden className={`h-1 rounded-full ${STAGE_STYLES[stage].fill}`} />
      <div className="flex items-baseline justify-between gap-2 px-2 pt-3">
        <h2 className="text-sm font-semibold text-text-primary">{label}</h2>
        <CountUp value={count} className="text-sm text-text-muted" />
      </div>
      <div className="flex-1 p-2">
        {count === 0 ? (
          <p className="text-sm text-text-muted">{dict.jobs.noCandidatesInStage}</p>
        ) : (
          <ul className="flex flex-col gap-2">{children}</ul>
        )}
      </div>
    </section>
  );
}
