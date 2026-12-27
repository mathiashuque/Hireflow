import type { CandidateStage } from "@/lib/api/candidates";

/**
 * The one place that maps a candidate stage to its color. `badge` is a soft background with
 * readable text; `fill` is a solid shape such as a bar segment or a dot. Class names are
 * written out in full so Tailwind can find them.
 */
export const STAGE_STYLES: Record<CandidateStage, { badge: string; fill: string }> = {
  Applied: { badge: "bg-stage-applied-soft text-stage-applied-text", fill: "bg-stage-applied-text" },
  Screening: { badge: "bg-stage-screening-soft text-stage-screening-text", fill: "bg-stage-screening-text" },
  Interview: { badge: "bg-stage-interview-soft text-stage-interview-text", fill: "bg-stage-interview-text" },
  Offer: { badge: "bg-stage-offer-soft text-stage-offer-text", fill: "bg-stage-offer-text" },
  Rejected: { badge: "bg-stage-rejected-soft text-stage-rejected-text", fill: "bg-stage-rejected-text" },
};
