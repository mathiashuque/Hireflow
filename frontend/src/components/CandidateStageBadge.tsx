"use client";

import type { CandidateStage } from "@/lib/api/candidates";
import { useI18n } from "@/i18n/LocaleProvider";
import { STAGE_STYLES } from "@/lib/stageStyles";
import { candidateStageLabel } from "@/i18n/enumLabels";

export function CandidateStageBadge({ stage }: { stage: CandidateStage }) {
  const { dict } = useI18n();
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STAGE_STYLES[stage].badge}`}>
      {candidateStageLabel(dict, stage)}
    </span>
  );
}
