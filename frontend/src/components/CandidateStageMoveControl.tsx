"use client";

import { useId, useState } from "react";
import { CANDIDATE_STAGES, type CandidateStage } from "@/lib/api/candidates";
import { Button } from "@/components/ui/Button";
import { AnimatedStatus } from "@/components/ui/StatusBanner";
import { useI18n } from "@/i18n/LocaleProvider";
import { candidateStageLabel } from "@/i18n/enumLabels";

type CandidateStageMoveControlProps = {
  currentStage: CandidateStage;
  disabled?: boolean;
  onMove: (target: CandidateStage) => Promise<void>;
  labelPrefix?: string;
};

/**
 * The way to move a candidate without dragging: pick a stage, then confirm. The button only
 * appears once another stage is picked.
 */
export function CandidateStageMoveControl({ currentStage, disabled, onMove, labelPrefix }: CandidateStageMoveControlProps) {
  const { dict } = useI18n();
  const selectId = useId();
  const [target, setTarget] = useState<CandidateStage>(currentStage);
  const [isMoving, setIsMoving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isNoOp = target === currentStage;

  async function handleMove() {
    if (isNoOp || isMoving) {
      return;
    }

    setError(null);
    setIsMoving(true);
    try {
      await onMove(target);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : dict.common.genericError);
    } finally {
      setIsMoving(false);
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <label htmlFor={selectId} className="sr-only">
          {labelPrefix ? `${labelPrefix} ${dict.candidates.moveStage.toLowerCase()}` : dict.candidates.moveTo}
        </label>
        <select
          id={selectId}
          value={target}
          onChange={(event) => setTarget(event.target.value as CandidateStage)}
          disabled={disabled || isMoving}
          className="h-8 min-w-0 rounded-lg border border-border-strong bg-surface px-2 text-[13px] text-text-primary transition disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-text-muted"
        >
          {CANDIDATE_STAGES.map((stage) => (
            <option key={stage} value={stage}>
              {candidateStageLabel(dict, stage)}
            </option>
          ))}
        </select>
        {isNoOp && !isMoving ? null : (
          <Button size="sm" variant="primary" disabled={disabled || isMoving} onClick={handleMove}>
            {isMoving ? dict.candidates.moving : dict.candidates.move}
          </Button>
        )}
      </div>
      <AnimatedStatus id={error}>
        <p role="alert" className="text-xs text-danger-text">
          {error}
        </p>
      </AnimatedStatus>
    </div>
  );
}
